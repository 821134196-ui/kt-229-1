import type { LossCalculationInput, LossResult } from '../../../shared/types/oee';

export type LossCategory = 'availability' | 'performance' | 'quality' | 'custom';

export interface LossType {
  id: string;
  name: string;
  category: LossCategory;
  description: string;
  color: string;
  calculate: (input: LossCalculationInput) => LossResult;
  isEnabled: boolean;
}
