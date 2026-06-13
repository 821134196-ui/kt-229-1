import type { LossType } from '../types';
import type { LossCalculationInput, LossResult } from '../../../../shared/types/oee';

export const ReducedSpeedLoss: LossType = {
  id: 'reduced-speed',
  name: '速度降低损失',
  category: 'performance',
  description: '实际运行速度低于标准速度导致的性能损失',
  color: '#eab308',
  isEnabled: true,
  calculate: (input: LossCalculationInput): LossResult => {
    const { productionRecords, equipment } = input;
    const totalOutput = productionRecords.reduce((sum, record) => sum + record.outputQuantity, 0);
    const totalActualRunTime = productionRecords.reduce((sum, record) => sum + record.actualRunTime, 0);
    
    const standardCycleTime = equipment.standardCycleTime;
    const expectedRunTime = totalOutput * standardCycleTime / 60;
    
    const duration = Math.max(0, expectedRunTime - totalActualRunTime);
    
    return {
      lossTypeId: 'reduced-speed',
      duration,
      impact: duration * 50,
    };
  },
};
