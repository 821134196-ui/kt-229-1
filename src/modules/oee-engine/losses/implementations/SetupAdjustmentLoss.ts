import type { LossType } from '../types';
import type { LossCalculationInput, LossResult } from '../../../../shared/types/oee';

export const SetupAdjustmentLoss: LossType = {
  id: 'setup-adjustment',
  name: '换型调整损失',
  category: 'availability',
  description: '产品换型、模具更换、参数调整等导致的停机损失',
  color: '#f97316',
  isEnabled: true,
  calculate: (input: LossCalculationInput): LossResult => {
    const { downtimeRecords } = input;
    const duration = downtimeRecords
      .filter(record => 
        record.reasonCode.startsWith('CHG') || 
        record.reasonCode.startsWith('SETUP') || 
        record.reasonCode.startsWith('CHANGE')
      )
      .reduce((sum, record) => sum + record.duration, 0);
    
    return {
      lossTypeId: 'setup-adjustment',
      duration,
      impact: duration * 50,
    };
  },
};
