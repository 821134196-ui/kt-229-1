import type { Shift } from '@/shared/types/production';
import type { TimePeriod } from '@/shared/types/oee';

export interface ShiftOeeData {
  shift: Shift;
  shiftName: string;
  oee: number;
  availability: number;
  performance: number;
  quality: number;
  output: number;
  goodQuantity: number;
  defectRate: number;
  recordCount: number;
}

export interface OperatorOeeData {
  operatorId: string;
  operatorName: string;
  employeeId: string;
  shift: Shift;
  shiftName: string;
  oee: number;
  availability: number;
  performance: number;
  quality: number;
  output: number;
  workHours: number;
  goodQuantity: number;
  defectQuantity: number;
  rank?: number;
}

export interface ComparisonFilter {
  period?: TimePeriod;
  equipmentIds?: string[];
}

export interface UseShiftComparisonParams {
  period?: TimePeriod;
  shift?: Shift;
  equipmentIds?: string[];
}

export interface UseShiftComparisonResult {
  shiftComparison: ShiftOeeData[];
  operatorRanking: OperatorOeeData[];
  loading: boolean;
  filter: ComparisonFilter;
  setFilter: (filter: Partial<ComparisonFilter>) => void;
}

export type SortField = 'oee' | 'output' | 'availability' | 'performance' | 'quality' | 'defectRate';

export type SortOrder = 'asc' | 'desc';

export const shiftNameMap: Record<Shift, string> = {
  morning: '早班',
  afternoon: '中班',
  night: '夜班',
};

export const shiftTimeMap: Record<Shift, string> = {
  morning: '08:00 - 16:00',
  afternoon: '16:00 - 24:00',
  night: '00:00 - 08:00',
};
