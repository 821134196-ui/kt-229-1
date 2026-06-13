export * from './types';

export { TargetCalculator } from './core/TargetCalculator';

export { useTargetTracking } from './hooks/useTargetTracking';

export { TargetProgressCard } from './components/TargetProgressCard';
export { GoalLineChart } from './components/GoalLineChart';
export { ImprovementTracker } from './components/ImprovementTracker';

export type {
  OeeTarget,
  ImprovementRecord,
  TargetProgress,
  ImprovementComparison,
} from './types';

export type { UseTargetTrackingResult } from './hooks/useTargetTracking';
