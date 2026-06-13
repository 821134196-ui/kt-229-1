import type { LossType } from '../types';
import type { LossCalculationInput, LossResult } from '../../../../shared/types/oee';

export const BreakdownLoss: LossType = {
  id: 'breakdown',
  name: '故障停机损失',
  category: 'availability',
  description: '设备机械、电气等故障导致的停机损失',
  color: '#ef4444',
  isEnabled: true,
  calculate: (input: LossCalculationInput): LossResult => {
    const { downtimeRecords } = input;
    const duration = downtimeRecords
      .filter(record => 
        record.reasonCode.startsWith('BRK') || 
        record.reasonCode.startsWith('BREAKDOWN') || 
        record.reasonCode.startsWith('MECH')
      )
      .reduce((sum, record) => sum + record.duration, 0);
    
    return {
      lossTypeId: 'breakdown',
      duration,
      impact: duration * 50,
    };
  },
};
