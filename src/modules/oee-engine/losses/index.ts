import { LossTypeRegistry } from './LossTypeRegistry';
import { BreakdownLoss } from './implementations/BreakdownLoss';
import { SetupAdjustmentLoss } from './implementations/SetupAdjustmentLoss';
import { IdlingMinorStopLoss } from './implementations/IdlingMinorStopLoss';
import { ReducedSpeedLoss } from './implementations/ReducedSpeedLoss';
import { QualityDefectLoss } from './implementations/QualityDefectLoss';
import { StartupYieldLoss } from './implementations/StartupYieldLoss';
import { MaterialChangeLoss } from './implementations/MaterialChangeLoss';

export * from './types';
export * from './LossTypeRegistry';
export * from './implementations/BreakdownLoss';
export * from './implementations/SetupAdjustmentLoss';
export * from './implementations/IdlingMinorStopLoss';
export * from './implementations/ReducedSpeedLoss';
export * from './implementations/QualityDefectLoss';
export * from './implementations/StartupYieldLoss';
export * from './implementations/MaterialChangeLoss';

export const registry = new LossTypeRegistry();

registry.register(BreakdownLoss);
registry.register(SetupAdjustmentLoss);
registry.register(IdlingMinorStopLoss);
registry.register(ReducedSpeedLoss);
registry.register(QualityDefectLoss);
registry.register(StartupYieldLoss);
registry.register(MaterialChangeLoss);
