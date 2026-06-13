export { OeeCalculator } from './core/OeeCalculator';
export { calculateAvailability } from './core/AvailabilityCalculator';
export { calculatePerformance } from './core/PerformanceCalculator';
export { calculateQuality } from './core/QualityCalculator';
export { registry as lossRegistry } from './losses';
export { useOeeCalculation } from './hooks/useOeeCalculation';
export * from './losses';
export type {
  OeeInput,
  OeeCalculationPlugin,
  LossType,
  LossTypeRegistry,
  ProductionRecord,
  DowntimeRecord,
  Equipment,
  TimePeriod,
  OeeResult,
  LossResult,
  LossCalculationInput,
} from './types';
