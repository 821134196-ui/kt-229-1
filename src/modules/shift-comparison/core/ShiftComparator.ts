import type { ProductionRecord, Shift } from '@/shared/types/production';
import type { TimePeriod } from '@/shared/types/oee';
import type { Operator } from '@/shared/types/equipment';
import type { ShiftOeeData, OperatorOeeData } from '../types';
import { shiftNameMap } from '../types';
import { OeeCalculator } from '@/modules/oee-engine/core/OeeCalculator';
import { registry } from '@/modules/oee-engine/losses';
import { useDataStore } from '@/store/useDataStore';

export class ShiftComparator {
  private calculator: OeeCalculator;

  constructor() {
    this.calculator = new OeeCalculator(registry);
  }

  compareShifts(
    records: ProductionRecord[],
    period?: TimePeriod
  ): ShiftOeeData[] {
    const { downtimeRecords } = useDataStore.getState();

    const shifts: Shift[] = ['morning', 'afternoon', 'night'];

    return shifts.map((shift) => {
      const shiftRecords = records.filter((r) => r.shift === shift);

      if (shiftRecords.length === 0) {
        return {
          shift,
          shiftName: shiftNameMap[shift],
          oee: 0,
          availability: 0,
          performance: 0,
          quality: 0,
          output: 0,
          goodQuantity: 0,
          defectRate: 0,
          recordCount: 0,
        };
      }

      const shiftDowntime = downtimeRecords.filter((d) => {
        const record = shiftRecords.find((r) => r.equipmentId === d.equipmentId);
        return record !== undefined;
      });

      const totalOutput = shiftRecords.reduce((sum, r) => sum + r.outputQuantity, 0);
      const totalGood = shiftRecords.reduce((sum, r) => sum + r.goodQuantity, 0);
      const totalDefect = shiftRecords.reduce((sum, r) => sum + r.defectQuantity, 0);
      const defectRate = totalOutput > 0 ? (totalDefect / totalOutput) * 100 : 0;

      const activePeriod = period || {
        start: new Date(Math.min(...shiftRecords.map((r) => r.timestamp.getTime()))),
        end: new Date(Math.max(...shiftRecords.map((r) => r.timestamp.getTime()))),
        granularity: 'day' as const,
      };

      const result = this.calculator.calculate({
        productionRecords: shiftRecords,
        downtimeRecords: shiftDowntime,
        period: activePeriod,
      });

      return {
        shift,
        shiftName: shiftNameMap[shift],
        oee: result.oee,
        availability: result.availability,
        performance: result.performance,
        quality: result.quality,
        output: totalOutput,
        goodQuantity: totalGood,
        defectRate,
        recordCount: shiftRecords.length,
      };
    });
  }

  compareOperators(
    records: ProductionRecord[],
    shift?: string
  ): OperatorOeeData[] {
    const { operators, downtimeRecords } = useDataStore.getState();

    let filteredRecords = records;
    if (shift) {
      filteredRecords = records.filter((r) => r.shift === shift);
    }

    const operatorRecordsMap = new Map<string, ProductionRecord[]>();

    filteredRecords.forEach((record) => {
      if (!operatorRecordsMap.has(record.operatorId)) {
        operatorRecordsMap.set(record.operatorId, []);
      }
      operatorRecordsMap.get(record.operatorId)!.push(record);
    });

    const results: OperatorOeeData[] = [];

    operatorRecordsMap.forEach((opRecords, operatorId) => {
      const operator = operators.find((o) => o.id === operatorId);
      if (!operator) return;

      const opDowntime = downtimeRecords.filter(
        (d) => d.operatorId === operatorId
      );

      const totalOutput = opRecords.reduce((sum, r) => sum + r.outputQuantity, 0);
      const totalGood = opRecords.reduce((sum, r) => sum + r.goodQuantity, 0);
      const totalDefect = opRecords.reduce((sum, r) => sum + r.defectQuantity, 0);
      const totalPlannedTime = opRecords.reduce((sum, r) => sum + r.plannedProductionTime, 0);
      const totalRunTime = opRecords.reduce((sum, r) => sum + r.actualRunTime, 0);

      const result = this.calculator.calculate({
        productionRecords: opRecords,
        downtimeRecords: opDowntime,
        period: {
          start: new Date(Math.min(...opRecords.map((r) => r.timestamp.getTime()))),
          end: new Date(Math.max(...opRecords.map((r) => r.timestamp.getTime()))),
          granularity: 'day' as const,
        },
      });

      results.push({
        operatorId,
        operatorName: operator.name,
        employeeId: operator.employeeId,
        shift: operator.shift,
        shiftName: shiftNameMap[operator.shift],
        oee: result.oee,
        availability: result.availability,
        performance: result.performance,
        quality: result.quality,
        output: totalOutput,
        workHours: Math.round(totalRunTime / 60),
        goodQuantity: totalGood,
        defectQuantity: totalDefect,
      });
    });

    results.sort((a, b) => b.oee - a.oee);

    return results.map((item, index) => ({
      ...item,
      rank: index + 1,
    }));
  }

  getShiftColor(shift: Shift): string {
    const colorMap: Record<Shift, string> = {
      morning: '#1e88e5',
      afternoon: '#43a047',
      night: '#fb8c00',
    };
    return colorMap[shift];
  }
}
