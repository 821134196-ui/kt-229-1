import type { ReliabilityMetrics, DowntimeRecord } from '../types';

export class ReliabilityCalculator {
  static calculateMTBF(downtimeRecords: DowntimeRecord[], productionHours: number): number {
    const failureCount = this.countFailures(downtimeRecords);
    if (failureCount === 0 || productionHours <= 0) {
      return 0;
    }
    return productionHours / failureCount;
  }

  static calculateMTTR(downtimeRecords: DowntimeRecord[]): number {
    const failureRecords = downtimeRecords.filter((r) => !r.isPlanned);
    const failureCount = failureRecords.length;
    if (failureCount === 0) {
      return 0;
    }
    const totalRepairTime = failureRecords.reduce((sum, r) => sum + r.duration, 0);
    return totalRepairTime / failureCount;
  }

  static calculateReliability(
    downtimeRecords: DowntimeRecord[],
    productionHours: number
  ): ReliabilityMetrics {
    const failureCount = this.countFailures(downtimeRecords);
    const mtbf = this.calculateMTBF(downtimeRecords, productionHours);
    const mttr = this.calculateMTTR(downtimeRecords);

    const totalDowntime = downtimeRecords
      .filter((r) => !r.isPlanned)
      .reduce((sum, r) => sum + r.duration, 0);

    const totalDowntimeHours = totalDowntime / 60;
    const totalTime = productionHours + totalDowntimeHours;
    const availability = totalTime > 0 ? productionHours / totalTime : 1;

    return {
      mtbf,
      mttr,
      availability,
      failureCount,
    };
  }

  private static countFailures(downtimeRecords: DowntimeRecord[]): number {
    return downtimeRecords.filter((r) => !r.isPlanned).length;
  }
}
