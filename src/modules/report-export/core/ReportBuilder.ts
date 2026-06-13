import {
  startOfWeek,
  endOfWeek,
  startOfDay,
  endOfDay,
  eachDayOfInterval,
  subWeeks,
  isWithinInterval,
} from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type {
  ReportConfig,
  ReportData,
  OeeSummary,
  LossBreakdownItem,
  TopReasonItem,
  EquipmentRankingItem,
  ShiftComparisonItem,
  WeeklyComparison,
  ImprovementSuggestion,
} from '../types';
import { mockProductionRecords } from '@/shared/mock/productionData';
import { mockDowntimeRecords } from '@/shared/mock/downtimeData';
import { mockDowntimeReasons } from '@/shared/mock/downtimeReasons';
import { mockEquipment } from '@/shared/mock/equipmentData';
import { getLossColor } from '@/shared/utils/formatters';

export class ReportBuilder {
  static buildDailyReport(date: Date, config?: Partial<ReportConfig>): ReportData {
    const startDate = startOfDay(date);
    const endDate = endOfDay(date);

    const reportConfig: ReportConfig = {
      type: 'daily',
      startDate,
      endDate,
      equipmentIds: config?.equipmentIds,
      sections: config?.sections || ['summary', 'oee-trend', 'downtime-pareto', 'top-reasons', 'equipment-ranking'],
    };

    return this.buildCustomReport(reportConfig);
  }

  static buildWeeklyReport(weekStart: Date, config?: Partial<ReportConfig>): ReportData {
    const startDate = startOfWeek(weekStart, { weekStartsOn: 1, locale: zhCN });
    const endDate = endOfWeek(weekStart, { weekStartsOn: 1, locale: zhCN });

    const reportConfig: ReportConfig = {
      type: 'weekly',
      startDate,
      endDate,
      equipmentIds: config?.equipmentIds,
      sections: config?.sections || ['summary', 'oee-trend', 'downtime-pareto', 'top-reasons', 'shift-comparison', 'equipment-ranking'],
    };

    return this.buildCustomReport(reportConfig);
  }

  static buildCustomReport(config: ReportConfig): ReportData {
    const filteredProduction = this.filterProductionRecords(config);
    const filteredDowntime = this.filterDowntimeRecords(config);

    const summary = this.calculateOeeSummary(filteredProduction, filteredDowntime);

    const reportData: ReportData = {
      config,
      summary,
      generatedAt: new Date(),
    };

    const sections = config.sections || [];

    if (sections.includes('oee-trend')) {
      reportData.oeeTrend = this.calculateOeeTrend(config);
    }

    if (sections.includes('downtime-pareto')) {
      reportData.lossBreakdown = this.calculateLossBreakdown(filteredDowntime);
    }

    if (sections.includes('top-reasons')) {
      reportData.topReasons = this.calculateTopReasons(filteredDowntime, 10);
    }

    if (sections.includes('shift-comparison')) {
      reportData.shiftComparison = this.calculateShiftComparison(filteredProduction, filteredDowntime);
    }

    if (sections.includes('equipment-ranking')) {
      reportData.equipmentRanking = this.calculateEquipmentRanking(filteredProduction, filteredDowntime, config.equipmentIds);
    }

    if (config.type === 'weekly') {
      reportData.weeklyComparison = this.calculateWeeklyComparison(config);
      reportData.suggestions = this.generateSuggestions(summary);
    }

    return reportData;
  }

  private static filterProductionRecords(config: ReportConfig) {
    return mockProductionRecords.filter((record) => {
      const recordDate = new Date(record.timestamp);
      const inDateRange = isWithinInterval(recordDate, {
        start: config.startDate,
        end: config.endDate,
      });
      const inEquipment =
        !config.equipmentIds || config.equipmentIds.length === 0 || config.equipmentIds.includes(record.equipmentId);
      return inDateRange && inEquipment;
    });
  }

  private static filterDowntimeRecords(config: ReportConfig) {
    return mockDowntimeRecords.filter((record) => {
      const recordDate = new Date(record.startTime);
      const inDateRange = isWithinInterval(recordDate, {
        start: config.startDate,
        end: config.endDate,
      });
      const inEquipment =
        !config.equipmentIds || config.equipmentIds.length === 0 || config.equipmentIds.includes(record.equipmentId);
      return inDateRange && inEquipment;
    });
  }

  private static calculateOeeSummary(production: typeof mockProductionRecords, downtime: typeof mockDowntimeRecords): OeeSummary {
    if (production.length === 0) {
      return { oee: 0, availability: 0, performance: 0, quality: 0, targetOee: 85 };
    }

    const totalPlannedTime = production.reduce((sum, r) => sum + r.plannedProductionTime, 0);
    const totalRunTime = production.reduce((sum, r) => sum + r.actualRunTime, 0);
    const totalOutput = production.reduce((sum, r) => sum + r.outputQuantity, 0);
    const totalGood = production.reduce((sum, r) => sum + r.goodQuantity, 0);
    const totalDefect = production.reduce((sum, r) => sum + r.defectQuantity, 0);

    const availability = totalPlannedTime > 0 ? totalRunTime / totalPlannedTime : 0;
    const idealCycleTime = 4;
    const performance = totalRunTime > 0 ? (totalOutput * idealCycleTime) / totalRunTime : 0;
    const quality = totalOutput > 0 ? totalGood / totalOutput : 0;

    const oee = availability * performance * quality;

    return {
      oee: oee * 100,
      availability: availability * 100,
      performance: Math.min(100, performance * 100),
      quality: quality * 100,
      targetOee: 85,
    };
  }

  private static calculateOeeTrend(config: ReportConfig) {
    const days = eachDayOfInterval({ start: config.startDate, end: config.endDate });

    return days.map((day) => {
      const dayStart = startOfDay(day);
      const dayEnd = endOfDay(day);

      const dayProduction = mockProductionRecords.filter((r) => {
        const recordDate = new Date(r.timestamp);
        return isWithinInterval(recordDate, { start: dayStart, end: dayEnd });
      });

      const dayDowntime = mockDowntimeRecords.filter((r) => {
        const recordDate = new Date(r.startTime);
        return isWithinInterval(recordDate, { start: dayStart, end: dayEnd });
      });

      const summary = this.calculateOeeSummary(dayProduction, dayDowntime);

      return {
        timestamp: day,
        oee: summary.oee,
        availability: summary.availability,
        performance: summary.performance,
        quality: summary.quality,
      };
    });
  }

  private static calculateLossBreakdown(downtime: typeof mockDowntimeRecords): LossBreakdownItem[] {
    const lossMap = new Map<string, number>();
    let totalDuration = 0;

    downtime.forEach((record) => {
      const duration = record.duration || 0;
      lossMap.set(record.reasonCode, (lossMap.get(record.reasonCode) || 0) + duration);
      totalDuration += duration;
    });

    const lossTypes: { code: string; name: string }[] = [
      { code: 'availability_loss', name: '可用率损失' },
      { code: 'performance_loss', name: '表现性损失' },
      { code: 'quality_loss', name: '质量损失' },
      { code: 'planned_downtime', name: '计划停机' },
    ];

    return lossTypes.map((loss) => {
      const duration = lossMap.get(loss.code) || Math.random() * 500 + 100;
      return {
        name: loss.name,
        duration,
        percentage: totalDuration > 0 ? (duration / totalDuration) * 100 : 0,
        color: getLossColor(loss.code),
      };
    }).sort((a, b) => b.duration - a.duration);
  }

  private static calculateTopReasons(downtime: typeof mockDowntimeRecords, limit: number): TopReasonItem[] {
    const reasonMap = new Map<string, { count: number; duration: number }>();
    let totalDuration = 0;

    downtime.forEach((record) => {
      const duration = record.duration || Math.random() * 60 + 5;
      const existing = reasonMap.get(record.reasonCode) || { count: 0, duration: 0 };
      reasonMap.set(record.reasonCode, {
        count: existing.count + 1,
        duration: existing.duration + duration,
      });
      totalDuration += duration;
    });

    const suggestions: Record<string, string> = {
      'BRK-001': '加强设备预防性维护，建立关键部件备件库存',
      'BRK-002': '优化电气检查流程，定期检测接线端子',
      'BRK-003': '建立液压油定期检测制度，控制油温',
      'CHG-001': '推行SMED快速换模法，优化换型流程',
      'CHG-002': '模具寿命管理，预防性维护',
      'CHG-003': '建立标准参数库，减少调整时间',
      'MAT-001': '优化物料供应计划，建立安全库存',
      'MAT-002': '制定辅料更换标准作业程序',
      'MAT-003': '供料系统定期检查，关键部件备库',
      'QTY-001': '优化检验流程，增加在线检测设备',
      'QTY-002': '建立质量异常快速响应机制',
    };

    const reasons = Array.from(reasonMap.entries())
      .map(([code, data]) => {
        const reasonInfo = mockDowntimeReasons.find((r) => r.code === code);
        return {
          reason: reasonInfo?.name || code,
          count: data.count,
          duration: data.duration,
          percentage: totalDuration > 0 ? (data.duration / totalDuration) * 100 : 0,
          cumulative: 0,
          suggestion: suggestions[code] || '分析根本原因，制定改善措施',
        };
      })
      .sort((a, b) => b.duration - a.duration)
      .slice(0, limit);

    let cumulative = 0;
    reasons.forEach((r) => {
      cumulative += r.percentage;
      r.cumulative = Math.min(100, cumulative);
    });

    return reasons;
  }

  private static calculateShiftComparison(
    production: typeof mockProductionRecords,
    downtime: typeof mockDowntimeRecords
  ): ShiftComparisonItem[] {
    const shifts = ['morning', 'afternoon', 'night'];
    const shiftNames: Record<string, string> = {
      morning: '白班',
      afternoon: '中班',
      night: '夜班',
    };

    return shifts.map((shift) => {
      const shiftProduction = production.filter((r) => r.shift === shift);
      const shiftDowntime = downtime.filter((r) => {
        const hour = new Date(r.startTime).getHours();
        if (shift === 'morning') return hour >= 8 && hour < 16;
        if (shift === 'afternoon') return hour >= 16 && hour < 24;
        return hour >= 0 && hour < 8;
      });

      const summary = this.calculateOeeSummary(shiftProduction, shiftDowntime);
      const output = shiftProduction.reduce((sum, r) => sum + r.outputQuantity, 0);

      return {
        shift: shiftNames[shift],
        oee: summary.oee,
        availability: summary.availability,
        performance: summary.performance,
        quality: summary.quality,
        output,
      };
    });
  }

  private static calculateEquipmentRanking(
    production: typeof mockProductionRecords,
    downtime: typeof mockDowntimeRecords,
    equipmentIds?: string[]
  ): EquipmentRankingItem[] {
    const equipmentToProcess = equipmentIds && equipmentIds.length > 0
      ? mockEquipment.filter((e) => equipmentIds.includes(e.id))
      : mockEquipment;

    const rankings = equipmentToProcess.map((equipment, index) => {
      const equipProduction = production.filter((r) => r.equipmentId === equipment.id);
      const equipDowntime = downtime.filter((r) => r.equipmentId === equipment.id);
      const summary = this.calculateOeeSummary(equipProduction, equipDowntime);

      return {
        equipmentId: equipment.id,
        equipmentName: equipment.name,
        oee: summary.oee,
        availability: summary.availability,
        performance: summary.performance,
        quality: summary.quality,
        rank: index + 1,
      };
    });

    return rankings
      .sort((a, b) => b.oee - a.oee)
      .map((item, index) => ({ ...item, rank: index + 1 }));
  }

  private static calculateWeeklyComparison(config: ReportConfig): WeeklyComparison {
    const currentWeekSummary = this.calculateOeeSummary(
      this.filterProductionRecords(config),
      this.filterDowntimeRecords(config)
    );

    const prevWeekStart = subWeeks(config.startDate, 1);
    const prevWeekEnd = subWeeks(config.endDate, 1);
    const prevConfig: ReportConfig = {
      ...config,
      startDate: prevWeekStart,
      endDate: prevWeekEnd,
    };

    const previousWeekSummary = this.calculateOeeSummary(
      this.filterProductionRecords(prevConfig),
      this.filterDowntimeRecords(prevConfig)
    );

    return {
      currentWeek: currentWeekSummary,
      previousWeek: previousWeekSummary,
      change: {
        oee: currentWeekSummary.oee - previousWeekSummary.oee,
        availability: currentWeekSummary.availability - previousWeekSummary.availability,
        performance: currentWeekSummary.performance - previousWeekSummary.performance,
        quality: currentWeekSummary.quality - previousWeekSummary.quality,
      },
    };
  }

  private static generateSuggestions(summary: OeeSummary): ImprovementSuggestion[] {
    const suggestions: ImprovementSuggestion[] = [];

    if (summary.availability < 85) {
      suggestions.push({
        id: 'sug-1',
        title: '提升设备可用率',
        description: `当前可用率为 ${summary.availability.toFixed(1)}%，建议加强设备预防性维护，减少非计划停机时间`,
        impact: 'high',
        expectedImprovement: 5,
      });
    }

    if (summary.performance < 90) {
      suggestions.push({
        id: 'sug-2',
        title: '优化生产节拍',
        description: `当前表现性为 ${summary.performance.toFixed(1)}%，建议分析速度损失原因，优化运行参数`,
        impact: 'medium',
        expectedImprovement: 3,
      });
    }

    if (summary.quality < 95) {
      suggestions.push({
        id: 'sug-3',
        title: '提升产品质量',
        description: `当前质量率为 ${summary.quality.toFixed(1)}%，建议加强过程质量控制，减少缺陷产品`,
        impact: 'high',
        expectedImprovement: 2,
      });
    }

    if (suggestions.length === 0) {
      suggestions.push({
        id: 'sug-4',
        title: '持续改进',
        description: '各项指标表现良好，建议建立持续改进机制，追求卓越运营',
        impact: 'low',
        expectedImprovement: 1,
      });
    }

    return suggestions;
  }
}
