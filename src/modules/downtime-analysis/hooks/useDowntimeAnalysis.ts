import { useMemo } from 'react';
import type {
  UseDowntimeAnalysisParams,
  UseDowntimeAnalysisResult,
  DowntimeGranularity,
} from '../types';
import { useDataStore } from '@/store/useDataStore';
import { ParetoAnalyzer } from '../core/ParetoAnalyzer';
import { ReliabilityCalculator } from '../core/ReliabilityCalculator';
import { DowntimeAnalyzer } from '../core/DowntimeAnalyzer';
import { getDateRange } from '@/shared/utils/dateUtils';
import type { TimePeriod } from '@/shared/types/oee';
import { differenceInHours } from 'date-fns';

export function useDowntimeAnalysis(
  params: UseDowntimeAnalysisParams = {}
): UseDowntimeAnalysisResult {
  const { equipmentIds, period, shift } = params;

  const { equipment, isLoaded, getDowntimeByPeriod, getRecordsByPeriod } = useDataStore();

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

  const filteredDowntimeRecords = useMemo(() => {
    let records = getDowntimeByPeriod(activePeriod);

    if (equipmentIds && equipmentIds.length > 0) {
      records = records.filter((r) => equipmentIds.includes(r.equipmentId));
    }

    return records;
  }, [activePeriod, equipmentIds, getDowntimeByPeriod]);

  const productionHours = useMemo(() => {
    const equipmentCount = filteredEquipment.length || 1;
    const hoursInPeriod = differenceInHours(activePeriod.end, activePeriod.start);
    return Math.max(0, hoursInPeriod * equipmentCount);
  }, [activePeriod, filteredEquipment]);

  const paretoData = useMemo(() => {
    if (!isLoaded) return [];
    return ParetoAnalyzer.analyzePareto(filteredDowntimeRecords);
  }, [filteredDowntimeRecords, isLoaded]);

  const reliabilityMetrics = useMemo(() => {
    if (!isLoaded) return null;
    return ReliabilityCalculator.calculateReliability(filteredDowntimeRecords, productionHours);
  }, [filteredDowntimeRecords, productionHours, isLoaded]);

  const repeatedFaults = useMemo(() => {
    if (!isLoaded) return [];
    return DowntimeAnalyzer.getTopRepeatedFaults(filteredDowntimeRecords, 10);
  }, [filteredDowntimeRecords, isLoaded]);

  const trendData = useMemo(() => {
    if (!isLoaded) return [];
    const granularity: DowntimeGranularity =
      activePeriod.granularity === 'week' || activePeriod.granularity === 'month'
        ? 'week'
        : 'day';
    return DowntimeAnalyzer.getDowntimeTrend(filteredDowntimeRecords, granularity);
  }, [filteredDowntimeRecords, activePeriod.granularity, isLoaded]);

  const byCategory = useMemo(() => {
    if (!isLoaded) return {};
    return DowntimeAnalyzer.getDowntimeByCategory(filteredDowntimeRecords);
  }, [filteredDowntimeRecords, isLoaded]);

  return {
    paretoData,
    reliabilityMetrics,
    repeatedFaults,
    trendData,
    byCategory,
    loading: !isLoaded,
  };
}
