import type { OeeTarget, OeeResult, TargetProgress, ImprovementRecord, ImprovementComparison } from '../types';

export class TargetCalculator {
  static calculateProgress(target: OeeTarget, currentData: OeeResult): TargetProgress {
    const currentValue = currentData.oee * 100;
    const progress = this.calculateAchievementRate(currentValue, target.targetValue);

    let trend: TargetProgress['trend'] = 'stable';
    if (currentValue > target.currentValue) {
      trend = 'up';
    } else if (currentValue < target.currentValue) {
      trend = 'down';
    }

    return {
      targetId: target.id,
      currentValue,
      targetValue: target.targetValue,
      progress,
      trend,
    };
  }

  static calculateTargetProgress(target: OeeTarget): number {
    return this.calculateAchievementRate(target.currentValue, target.targetValue);
  }

  static calculateAchievementRate(current: number, target: number): number {
    if (target === 0) return 0;
    return Math.min(100, Math.max(0, (current / target) * 100));
  }

  static getImprovementTrend(records: ImprovementRecord[]): Array<{ date: Date; value: number }> {
    const sortedRecords = [...records].sort(
      (a, b) => new Date(a.implementDate).getTime() - new Date(b.implementDate).getTime()
    );

    const trend: Array<{ date: Date; value: number }> = [];

    if (sortedRecords.length > 0) {
      const firstRecord = sortedRecords[0];
      trend.push({
        date: new Date(new Date(firstRecord.implementDate).getTime() - 86400000),
        value: firstRecord.beforeValue,
      });
    }

    sortedRecords.forEach((record) => {
      trend.push({
        date: new Date(record.implementDate),
        value: record.afterValue,
      });
    });

    return trend;
  }

  static calculateImprovementComparison(record: ImprovementRecord): ImprovementComparison {
    const improvement = record.afterValue - record.beforeValue;
    const improvementPercentage =
      record.beforeValue > 0 ? (improvement / record.beforeValue) * 100 : 0;

    return {
      recordId: record.id,
      description: record.description,
      beforeValue: record.beforeValue,
      afterValue: record.afterValue,
      improvement,
      improvementPercentage,
    };
  }

  static calculateAllImprovements(records: ImprovementRecord[]): ImprovementComparison[] {
    return records.map((record) => this.calculateImprovementComparison(record));
  }

  static getProgressColor(progress: number): string {
    if (progress >= 100) return 'green';
    if (progress >= 80) return 'yellow';
    return 'red';
  }

  static getTrendIcon(trend: TargetProgress['trend']): string {
    const icons = {
      up: '↑',
      down: '↓',
      stable: '→',
    };
    return icons[trend];
  }
}
