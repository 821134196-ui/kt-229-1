import type { ProductionRecord, Equipment } from '../types';
import { clamp } from '@/shared/utils/numberUtils';

export function calculatePerformance(
  productionRecords: ProductionRecord[],
  equipment?: Equipment
): number {
  if (productionRecords.length === 0 || !equipment) {
    return 0;
  }

  const totalOutput = productionRecords.reduce(
    (sum, record) => sum + record.outputQuantity,
    0
  );

  const totalActualRunTime = productionRecords.reduce(
    (sum, record) => sum + record.actualRunTime,
    0
  );

  if (totalActualRunTime <= 0 || equipment.standardCycleTime <= 0) {
    return 0;
  }

  const totalStandardTime = (totalOutput * equipment.standardCycleTime) / 60;

  return clamp(totalStandardTime / totalActualRunTime, 0, 1);
}
