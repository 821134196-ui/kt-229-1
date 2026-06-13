import type { ProductionRecord, DowntimeRecord } from '../types';
import { clamp } from '@/shared/utils/numberUtils';

export function calculateAvailability(
  productionRecords: ProductionRecord[],
  downtimeRecords: DowntimeRecord[]
): number {
  if (productionRecords.length === 0) {
    return 0;
  }

  const plannedProductionTime = productionRecords.reduce(
    (sum, record) => sum + record.plannedProductionTime,
    0
  );

  if (plannedProductionTime <= 0) {
    return 0;
  }

  const unplannedDowntime = downtimeRecords
    .filter((record) => !record.isPlanned)
    .reduce((sum, record) => sum + record.duration, 0);

  const actualRunTime = plannedProductionTime - unplannedDowntime;

  return clamp(actualRunTime / plannedProductionTime, 0, 1);
}
