export * from './types';

export { ParetoAnalyzer } from './core/ParetoAnalyzer';
export { ReliabilityCalculator } from './core/ReliabilityCalculator';
export { DowntimeAnalyzer } from './core/DowntimeAnalyzer';

export { useDowntimeAnalysis } from './hooks/useDowntimeAnalysis';

export { ParetoChart } from './components/ParetoChart';
export { MtbfMttrCard } from './components/MtbfMttrCard';
export { RepeatedFaultRanking } from './components/RepeatedFaultRanking';

export type {
  ParetoItem,
  ReliabilityMetrics,
  RepeatedFault,
  DowntimeTrendPoint,
  UseDowntimeAnalysisParams,
  UseDowntimeAnalysisResult,
  DowntimeGranularity,
  SortField,
  DowntimeRecord,
} from './types';
