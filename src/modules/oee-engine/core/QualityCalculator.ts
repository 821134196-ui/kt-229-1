import type { ProductionRecord } from '../types';
import { clamp } from '@/shared/utils/numberUtils';

export function calculateQuality(productionRecords: ProductionRecord[]): number {
  if (productionRecords.length === 0) {
    return 0;
  }

  const totalOutput = productionRecords.reduce(
    (sum, record) => sum + record.outputQuantity,
    0
  );

  if (totalOutput <= 0) {
    return 0;
  }

  const totalGood = productionRecords.reduce(
    (sum, record) => sum + record.goodQuantity,
    0
  );

  return clamp(totalGood / totalOutput, 0, 1);
}
