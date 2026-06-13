import type { LossType } from '../types';
import type { LossCalculationInput, LossResult } from '../../../../shared/types/oee';

export const MaterialChangeLoss: LossType = {
  id: 'material-change',
  name: '换料损失',
  category: 'availability',
  description: '原材料更换、工件切换导致的停机损失',
  color: '#f97316',
  isEnabled: true,
  calculate: (input: LossCalculationInput): LossResult => {
    const { downtimeRecords, equipment } = input;
    const duration = downtimeRecords
      .filter((record) =>
        record.reasonCode.startsWith('MAT') ||
        record.reasonCode.startsWith('MATERIAL') ||
        record.reasonCode.startsWith('FEED')
      )
      .reduce((sum, record) => sum + record.duration, 0);

    const ratePerHour = equipment.ratedCapacity || 60;
    const impact = (duration / 60) * ratePerHour;

    return {
      lossTypeId: 'material-change',
      duration,
      impact,
    };
  },
};
