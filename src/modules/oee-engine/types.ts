import type { ProductionRecord, DowntimeRecord } from '@/shared/types/production';
import type { Equipment } from '@/shared/types/equipment';
import type { TimePeriod, OeeResult, LossCalculationInput, LossResult } from '@/shared/types/oee';
import type { LossType } from './losses/types';
import type { LossTypeRegistry } from './losses/LossTypeRegistry';

export interface OeeInput {
  productionRecords: ProductionRecord[];
  downtimeRecords: DowntimeRecord[];
  equipment?: Equipment;
  period?: TimePeriod;
}

export interface OeeCalculationPlugin {
  beforeCalculate?: (input: OeeInput) => OeeInput;
  afterCalculate?: (result: OeeResult, input: OeeInput) => OeeResult;
  customMetrics?: (input: LossCalculationInput) => Record<string, number>;
}

export type {
  ProductionRecord,
  DowntimeRecord,
  Equipment,
  TimePeriod,
  OeeResult,
  LossResult,
  LossCalculationInput,
  LossType,
  LossTypeRegistry,
};
