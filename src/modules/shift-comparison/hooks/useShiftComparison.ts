import { useMemo, useState, useCallback } from 'react';
import type { TimePeriod } from '@/shared/types/oee';
import type { Shift } from '@/shared/types/production';
import { useDataStore } from '@/store/useDataStore';
import { useOeeCalculation } from '@/modules/oee-engine/hooks/useOeeCalculation';
import { ShiftComparator } from '../core/ShiftComparator';
import type {
  UseShiftComparisonParams,
  UseShiftComparisonResult,
  ComparisonFilter,
  ShiftOeeData,
  OperatorOeeData,
} from '../types';

export function useShiftComparison(
  params: UseShiftComparisonParams = {}
): UseShiftComparisonResult {
  const { period: initialPeriod, shift: initialShift, equipmentIds: initialEquipmentIds } = params;

  const [filter, setFilterState] = useState<ComparisonFilter>({
    period: initialPeriod,
    equipmentIds: initialEquipmentIds,
  });

  const { isLoaded, productionRecords } = useDataStore();

  const { overallOee, loading: oeeLoading } = useOeeCalculation({
    period: filter.period,
    equipmentIds: filter.equipmentIds,
    shift: initialShift,
  });

  const shiftComparator = useMemo(() => new ShiftComparator(), []);

  const filteredRecords = useMemo(() => {
    let records = [...productionRecords];

    if (filter.period) {
      const { start, end } = filter.period;
      records = records.filter((r) => r.timestamp >= start && r.timestamp <= end);
    }

    if (filter.equipmentIds && filter.equipmentIds.length > 0) {
      records = records.filter((r) => filter.equipmentIds!.includes(r.equipmentId));
    }

    if (initialShift) {
      records = records.filter((r) => r.shift === initialShift);
    }

    return records;
  }, [productionRecords, filter.period, filter.equipmentIds, initialShift]);

  const shiftComparison = useMemo((): ShiftOeeData[] => {
    if (!isLoaded || filteredRecords.length === 0) {
      return [];
    }

    return shiftComparator.compareShifts(filteredRecords, filter.period);
  }, [isLoaded, filteredRecords, filter.period, shiftComparator]);

  const operatorRanking = useMemo((): OperatorOeeData[] => {
    if (!isLoaded || filteredRecords.length === 0) {
      return [];
    }

    return shiftComparator.compareOperators(filteredRecords, initialShift);
  }, [isLoaded, filteredRecords, initialShift, shiftComparator]);

  const setFilter = useCallback((newFilter: Partial<ComparisonFilter>) => {
    setFilterState((prev) => ({
      ...prev,
      ...newFilter,
    }));
  }, []);

  return {
    shiftComparison,
    operatorRanking,
    loading: !isLoaded || oeeLoading,
    filter,
    setFilter,
  };
}
