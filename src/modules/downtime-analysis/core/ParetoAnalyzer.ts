import type { ParetoItem, DowntimeRecord } from '../types';
import { mockDowntimeReasons } from '@/shared/mock/downtimeReasons';

export class ParetoAnalyzer {
  static analyzePareto(downtimeRecords: DowntimeRecord[], topN?: number): ParetoItem[] {
    const reasonMap = new Map<string, { count: number; duration: number }>();

    for (const record of downtimeRecords) {
      if (record.isPlanned) continue;

      const existing = reasonMap.get(record.reasonCode);
      if (existing) {
        existing.count += 1;
        existing.duration += record.duration;
      } else {
        reasonMap.set(record.reasonCode, {
          count: 1,
          duration: record.duration,
        });
      }
    }

    const totalDuration = Array.from(reasonMap.values()).reduce(
      (sum, item) => sum + item.duration,
      0
    );

    const items: ParetoItem[] = Array.from(reasonMap.entries())
      .map(([reasonCode, data]) => {
        const reason = mockDowntimeReasons.find((r) => r.code === reasonCode);
        const percentage = totalDuration > 0 ? data.duration / totalDuration : 0;

        return {
          reasonCode,
          reasonName: reason?.name || reasonCode,
          count: data.count,
          duration: data.duration,
          percentage,
          cumulativePercentage: 0,
        };
      })
      .sort((a, b) => b.duration - a.duration);

    let cumulative = 0;
    const itemsWithCumulative = items.map((item) => {
      cumulative += item.percentage;
      return {
        ...item,
        cumulativePercentage: cumulative,
      };
    });

    if (topN && topN > 0 && topN < itemsWithCumulative.length) {
      return itemsWithCumulative.slice(0, topN);
    }

    return itemsWithCumulative;
  }
}
