import type { LossType } from '../types';
import type { LossCalculationInput, LossResult } from '../../../../shared/types/oee';

export const StartupYieldLoss: LossType = {
  id: 'startup-yield',
  name: '开机报废损失',
  category: 'quality',
  description: '设备开机、预热阶段产生的报废和质量损失',
  color: '#a855f7',
  isEnabled: true,
  calculate: (input: LossCalculationInput): LossResult => {
    const { downtimeRecords } = input;
    const duration = downtimeRecords
      .filter(record => 
        record.reasonCode.includes('STARTUP') || 
        record.reasonCode.includes('WARMUP') ||
        record.reasonCode.includes('QTY') ||
        record.reasonCategory === '质量问题'
      )
      .reduce((sum, record) => sum + record.duration, 0);
    
    return {
      lossTypeId: 'startup-yield',
      duration,
      impact: duration * 50,
    };
  },
};
