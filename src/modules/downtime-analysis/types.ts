import type { DowntimeRecord } from '@/shared/types/production';
import type { TimePeriod } from '@/shared/types/oee';
import type { Shift } from '@/shared/types/production';

export interface ParetoItem {
  reasonCode: string;
  reasonName: string;
  count: number;
  duration: number;
  percentage: number;
  cumulativePercentage: number;
}

export interface ReliabilityMetrics {
  mtbf: number;
  mttr: number;
  availability: number;
  failureCount: number;
}

export interface RepeatedFault {
  equipmentId: string;
  equipmentName: string;
  reasonCode: string;
  reasonName: string;
  faultCount: number;
  totalDowntime: number;
}

export interface DowntimeTrendPoint {
  date: Date;
  duration: number;
  count: number;
}

export interface UseDowntimeAnalysisParams {
  equipmentIds?: string[];
  period?: TimePeriod;
  shift?: Shift;
}

export interface UseDowntimeAnalysisResult {
  paretoData: ParetoItem[];
  reliabilityMetrics: ReliabilityMetrics | null;
  repeatedFaults: RepeatedFault[];
  trendData: DowntimeTrendPoint[];
  byCategory: Record<string, { duration: number; count: number }>;
  loading: boolean;
}

export type DowntimeGranularity = 'day' | 'week';

export type SortField = 'faultCount' | 'totalDowntime';

export { DowntimeRecord };
