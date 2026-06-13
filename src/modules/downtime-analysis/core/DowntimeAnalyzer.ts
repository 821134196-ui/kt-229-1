import type {
  RepeatedFault,
  DowntimeTrendPoint,
  DowntimeRecord,
  DowntimeGranularity,
} from '../types';
import { mockEquipment } from '@/shared/mock/equipmentData';
import { mockDowntimeReasons } from '@/shared/mock/downtimeReasons';
import { startOfDay, startOfWeek, addDays, addWeeks, isBefore, format } from 'date-fns';

export class DowntimeAnalyzer {
  static getTopRepeatedFaults(
    downtimeRecords: DowntimeRecord[],
    topN: number = 10
  ): RepeatedFault[] {
    const faultMap = new Map<string, { faultCount: number; totalDowntime: number }>();

    for (const record of downtimeRecords) {
      if (record.isPlanned) continue;

      const key = `${record.equipmentId}-${record.reasonCode}`;
      const existing = faultMap.get(key);
      if (existing) {
        existing.faultCount += 1;
        existing.totalDowntime += record.duration;
      } else {
        faultMap.set(key, {
          faultCount: 1,
          totalDowntime: record.duration,
        });
      }
    }

    const faults: RepeatedFault[] = Array.from(faultMap.entries())
      .map(([key, data]) => {
        const [equipmentId, reasonCode] = key.split('-');
        const equipment = mockEquipment.find((e) => e.id === equipmentId);
        const reason = mockDowntimeReasons.find((r) => r.code === reasonCode);

        return {
          equipmentId,
          equipmentName: equipment?.name || equipmentId,
          reasonCode,
          reasonName: reason?.name || reasonCode,
          faultCount: data.faultCount,
          totalDowntime: data.totalDowntime,
        };
      })
      .sort((a, b) => b.faultCount - a.faultCount);

    return faults.slice(0, topN);
  }

  static getDowntimeTrend(
    downtimeRecords: DowntimeRecord[],
    granularity: DowntimeGranularity = 'day'
  ): DowntimeTrendPoint[] {
    if (downtimeRecords.length === 0) return [];

    const unplannedRecords = downtimeRecords.filter((r) => !r.isPlanned);
    if (unplannedRecords.length === 0) return [];

    const sortedRecords = [...unplannedRecords].sort(
      (a, b) => a.startTime.getTime() - b.startTime.getTime()
    );

    const firstDate = sortedRecords[0].startTime;
    const lastDate = sortedRecords[sortedRecords.length - 1].startTime;

    const startOfPeriod =
      granularity === 'day' ? startOfDay(firstDate) : startOfWeek(firstDate, { weekStartsOn: 1 });
    const endOfPeriod =
      granularity === 'day' ? startOfDay(lastDate) : startOfWeek(lastDate, { weekStartsOn: 1 });

    const points: DowntimeTrendPoint[] = [];
    let currentPoint = new Date(startOfPeriod);

    while (isBefore(currentPoint, endOfPeriod) || currentPoint.getTime() === endOfPeriod.getTime()) {
      const nextPoint =
        granularity === 'day' ? addDays(currentPoint, 1) : addWeeks(currentPoint, 1);

      const periodRecords = unplannedRecords.filter(
        (r) => r.startTime >= currentPoint && r.startTime < nextPoint
      );

      points.push({
        date: new Date(currentPoint),
        duration: periodRecords.reduce((sum, r) => sum + r.duration, 0),
        count: periodRecords.length,
      });

      currentPoint = nextPoint;
    }

    return points;
  }

  static getDowntimeByCategory(
    downtimeRecords: DowntimeRecord[]
  ): Record<string, { duration: number; count: number }> {
    const categoryMap = new Map<string, { duration: number; count: number }>();

    for (const record of downtimeRecords) {
      if (record.isPlanned) continue;

      const existing = categoryMap.get(record.reasonCategory);
      if (existing) {
        existing.duration += record.duration;
        existing.count += 1;
      } else {
        categoryMap.set(record.reasonCategory, {
          duration: record.duration,
          count: 1,
        });
      }
    }

    return Object.fromEntries(categoryMap.entries());
  }

  static formatTrendDate(date: Date, granularity: DowntimeGranularity): string {
    if (granularity === 'day') {
      return format(date, 'MM-dd');
    }
    const weekEnd = addDays(date, 6);
    return `${format(date, 'MM-dd')}~${format(weekEnd, 'MM-dd')}`;
  }
}
