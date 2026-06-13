import type { LossType } from '../types';
import type { LossCalculationInput, LossResult } from '../../../../shared/types/oee';

export const QualityDefectLoss: LossType = {
  id: 'quality-defect',
  name: '质量缺陷损失',
  category: 'quality',
  description: '生产过程中产生的次品和缺陷导致的质量损失',
  color: '#8b5cf6',
  isEnabled: true,
  calculate: (input: LossCalculationInput): LossResult => {
    const { productionRecords, equipment } = input;
    const totalDefectQuantity = productionRecords.reduce((sum, record) => sum + record.defectQuantity, 0);
    const standardCycleTime = equipment.standardCycleTime;
    
    const duration = totalDefectQuantity * standardCycleTime / 60;
    
    return {
      lossTypeId: 'quality-defect',
      duration,
      impact: duration * 50,
    };
  },
};
