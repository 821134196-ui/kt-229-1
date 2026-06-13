import type { LossType } from '../types';
import type { LossCalculationInput, LossResult } from '../../../../shared/types/oee';

export const IdlingMinorStopLoss: LossType = {
  id: 'idling-minor-stop',
  name: '空转/小停顿损失',
  category: 'performance',
  description: '短时间停机（小于10分钟）和空转导致的性能损失',
  color: '#f59e0b',
  isEnabled: true,
  calculate: (input: LossCalculationInput): LossResult => {
    const { downtimeRecords } = input;
    const duration = downtimeRecords
      .filter(record => 
        record.duration < 10 && 
        (record.reasonCode.includes('IDLE') || 
         record.reasonCode.includes('OTH') ||
         record.reasonCategory === '其他')
      )
      .reduce((sum, record) => sum + record.duration, 0);
    
    return {
      lossTypeId: 'idling-minor-stop',
      duration,
      impact: duration * 50,
    };
  },
};
