import type {
  OeeInput,
  OeeResult,
  OeeCalculationPlugin,
  LossTypeRegistry,
  LossCalculationInput,
  Equipment,
  TimePeriod,
} from '../types';
import { calculateAvailability } from './AvailabilityCalculator';
import { calculatePerformance } from './PerformanceCalculator';
import { calculateQuality } from './QualityCalculator';
import { clamp } from '@/shared/utils/numberUtils';

export class OeeCalculator {
  private lossRegistry: LossTypeRegistry;
  private plugins: OeeCalculationPlugin[] = [];

  constructor(lossRegistry: LossTypeRegistry) {
    this.lossRegistry = lossRegistry;
  }

  use(plugin: OeeCalculationPlugin): void {
    this.plugins.push(plugin);
  }

  calculate(input: OeeInput): OeeResult {
    let processedInput = { ...input };

    for (const plugin of this.plugins) {
      if (plugin.beforeCalculate) {
        processedInput = plugin.beforeCalculate(processedInput);
      }
    }

    const { productionRecords, downtimeRecords, equipment, period } = processedInput;

    const availability = calculateAvailability(productionRecords, downtimeRecords);
    const performance = calculatePerformance(productionRecords, equipment);
    const quality = calculateQuality(productionRecords);
    const oee = clamp(availability * performance * quality, 0, 1);

    const lossInput: LossCalculationInput = {
      productionRecords,
      downtimeRecords,
      equipment: equipment || this.createDefaultEquipment(),
      period: period || this.createDefaultPeriod(),
    };

    const enabledLossTypes = this.lossRegistry.getAll();
    let losses = enabledLossTypes.map((lossType) => lossType.calculate(lossInput));

    const totalLossDuration = losses.reduce((sum, loss) => sum + loss.duration, 0);
    losses = losses.map((loss) => ({
      ...loss,
      percentage: totalLossDuration > 0 ? loss.duration / totalLossDuration : 0,
    }));

    let result: OeeResult = {
      availability,
      performance,
      quality,
      oee,
      losses,
      timestamp: new Date(),
    };

    for (const plugin of this.plugins) {
      if (plugin.afterCalculate) {
        result = plugin.afterCalculate(result, processedInput);
      }
    }

    const customMetrics: Record<string, number> = {};
    for (const plugin of this.plugins) {
      if (plugin.customMetrics) {
        const metrics = plugin.customMetrics(lossInput);
        Object.assign(customMetrics, metrics);
      }
    }

    if (Object.keys(customMetrics).length > 0) {
      result.customMetrics = customMetrics;
    }

    return result;
  }

  private createDefaultEquipment(): Equipment {
    return {
      id: 'default',
      name: 'Default',
      code: 'DEFAULT',
      productionLineId: 'default',
      workshopId: 'default',
      standardCycleTime: 60,
      ratedCapacity: 0,
      status: 'running',
    };
  }

  private createDefaultPeriod(): TimePeriod {
    const now = new Date();
    return {
      start: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
      end: now,
      granularity: 'day',
    };
  }
}
