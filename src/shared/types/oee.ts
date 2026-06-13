import type { ProductionRecord, DowntimeRecord } from './production';
import type { Equipment } from './equipment';

export interface TimePeriod {
  start: Date;
  end: Date;
  granularity: 'hour' | 'day' | 'week' | 'month';
}

export interface LossResult {
  lossTypeId: string;
  duration: number;
  impact: number;
  percentage?: number;
}

export interface OeeResult {
  availability: number;
  performance: number;
  quality: number;
  oee: number;
  losses: LossResult[];
  customMetrics?: Record<string, number>;
  timestamp: Date;
}

export interface OeeTrendPoint {
  timestamp: Date;
  oee: number;
  availability: number;
  performance: number;
  quality: number;
}

export interface LossCalculationInput {
  productionRecords: ProductionRecord[];
  downtimeRecords: DowntimeRecord[];
  equipment: Equipment;
  period: TimePeriod;
}
