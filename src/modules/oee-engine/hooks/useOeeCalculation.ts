import { useMemo } from 'react';
import type { TimePeriod, OeeResult, OeeTrendPoint } from '@/shared/types/oee';
import type { Shift } from '@/shared/types/production';
import { useDataStore } from '@/store/useDataStore';
import { OeeCalculator } from '../core/OeeCalculator';
import { registry } from '../losses';
import { getDateRange } from '@/shared/utils/dateUtils';
import {
  startOfHour,
  startOfDay,
  startOfWeek,
  startOfMonth,
  addHours,
  addDays,
  addWeeks,
  isBefore,
} from 'date-fns';

interface UseOeeCalculationParams {
  equipmentIds?: string[];
  period?: TimePeriod;
  shift?: Shift;
}

interface UseOeeCalculationResult {
  overallOee: OeeResult | null;
  byEquipment: Record<string, OeeResult>;
  trends: OeeTrendPoint[];
  loading: boolean;
}

export function useOeeCalculation(
  params: UseOeeCalculationParams = {}
): UseOeeCalculationResult {
  const { equipmentIds, period, shift } = params;

  const {
    equipment,
    isLoaded,
    getRecordsByPeriod,
    getDowntimeByPeriod,
  } = useDataStore();

  const defaultPeriod: TimePeriod = useMemo(() => {
    const range = getDateRange('day');
    return {
      ...range,
      granularity: 'day',
    };
  }, []);

  const activePeriod = period || defaultPeriod;

  const filteredEquipment = useMemo(() => {
    if (equipmentIds && equipmentIds.length > 0) {
      return equipment.filter((e) => equipmentIds.includes(e.id));
    }
    return equipment;
  }, [equipment, equipmentIds]);

  const filteredProductionRecords = useMemo(() => {
    let records = getRecordsByPeriod(activePeriod);

    if (equipmentIds && equipmentIds.length > 0) {
      records = records.filter((r) => equipmentIds.includes(r.equipmentId));
    }

    if (shift) {
      records = records.filter((r) => r.shift === shift);
    }

    return records;
  }, [activePeriod, equipmentIds, shift, getRecordsByPeriod]);

  const filteredDowntimeRecords = useMemo(() => {
    let records = getDowntimeByPeriod(activePeriod);

    if (equipmentIds && equipmentIds.length > 0) {
      records = records.filter((r) => equipmentIds.includes(r.equipmentId));
    }

    return records;
  }, [activePeriod, equipmentIds, getDowntimeByPeriod]);

  const calculator = useMemo(() => {
    return new OeeCalculator(registry);
  }, []);

  const overallOee = useMemo((): OeeResult | null => {
    if (!isLoaded || filteredProductionRecords.length === 0) {
      return null;
    }

    return calculator.calculate({
      productionRecords: filteredProductionRecords,
      downtimeRecords: filteredDowntimeRecords,
      period: activePeriod,
    });
  }, [calculator, filteredProductionRecords, filteredDowntimeRecords, activePeriod, isLoaded]);

  const byEquipment = useMemo((): Record<string, OeeResult> => {
    if (!isLoaded) {
      return {};
    }

    const result: Record<string, OeeResult> = {};

    for (const eq of filteredEquipment) {
      const eqProductionRecords = filteredProductionRecords.filter(
        (r) => r.equipmentId === eq.id
      );
      const eqDowntimeRecords = filteredDowntimeRecords.filter(
        (r) => r.equipmentId === eq.id
      );

      if (eqProductionRecords.length > 0) {
        result[eq.id] = calculator.calculate({
          productionRecords: eqProductionRecords,
          downtimeRecords: eqDowntimeRecords,
          equipment: eq,
          period: activePeriod,
        });
      }
    }

    return result;
  }, [calculator, filteredEquipment, filteredProductionRecords, filteredDowntimeRecords, activePeriod, isLoaded]);

  const trends = useMemo((): OeeTrendPoint[] => {
    if (!isLoaded || filteredProductionRecords.length === 0) {
      return [];
    }

    const points: OeeTrendPoint[] = [];
    const { start, end, granularity } = activePeriod;

    let currentPoint = new Date(start);
    const getNextPoint = (date: Date): Date => {
      switch (granularity) {
        case 'hour':
          return addHours(date, 1);
        case 'day':
          return addDays(date, 1);
        case 'week':
          return addWeeks(date, 1);
        case 'month':
          return addDays(date, 30);
        default:
          return addDays(date, 1);
      }
    };

    const getStartOfPeriod = (date: Date): Date => {
      switch (granularity) {
        case 'hour':
          return startOfHour(date);
        case 'day':
          return startOfDay(date);
        case 'week':
          return startOfWeek(date, { weekStartsOn: 1 });
        case 'month':
          return startOfMonth(date);
        default:
          return startOfDay(date);
      }
    };

    while (isBefore(currentPoint, end) || currentPoint.getTime() === end.getTime()) {
      const periodStart = getStartOfPeriod(currentPoint);
      const periodEnd = getNextPoint(periodStart);

      const periodProduction = filteredProductionRecords.filter(
        (r) => r.timestamp >= periodStart && r.timestamp < periodEnd
      );

      const periodDowntime = filteredDowntimeRecords.filter(
        (d) => d.startTime >= periodStart && d.startTime < periodEnd
      );

      if (periodProduction.length > 0) {
        const result = calculator.calculate({
          productionRecords: periodProduction,
          downtimeRecords: periodDowntime,
          period: { start: periodStart, end: periodEnd, granularity },
        });

        points.push({
          timestamp: periodStart,
          oee: result.oee,
          availability: result.availability,
          performance: result.performance,
          quality: result.quality,
        });
      }

      currentPoint = getNextPoint(currentPoint);
    }

    return points;
  }, [calculator, filteredProductionRecords, filteredDowntimeRecords, activePeriod, isLoaded]);

  return {
    overallOee,
    byEquipment,
    trends,
    loading: !isLoaded,
  };
}
