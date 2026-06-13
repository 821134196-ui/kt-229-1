export type Shift = 'morning' | 'afternoon' | 'night';

export interface ProductionRecord {
  id: string;
  equipmentId: string;
  timestamp: Date;
  shift: Shift;
  operatorId: string;
  outputQuantity: number;
  goodQuantity: number;
  defectQuantity: number;
  plannedProductionTime: number;
  actualRunTime: number;
  plannedDowntime: number;
}

export interface DowntimeRecord {
  id: string;
  equipmentId: string;
  startTime: Date;
  endTime: Date;
  duration: number;
  reasonCode: string;
  reasonCategory: string;
  description: string;
  isPlanned: boolean;
  operatorId?: string;
}

export interface DowntimeReason {
  code: string;
  name: string;
  category: string;
  color: string;
  isEnabled: boolean;
}
