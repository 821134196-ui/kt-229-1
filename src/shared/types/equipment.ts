export interface Equipment {
  id: string;
  name: string;
  code: string;
  productionLineId: string;
  workshopId: string;
  standardCycleTime: number;
  ratedCapacity: number;
  status: 'running' | 'stopped' | 'idle' | 'maintenance';
}

export interface ProductionLine {
  id: string;
  name: string;
  workshopId: string;
  equipmentIds: string[];
}

export interface Workshop {
  id: string;
  name: string;
  productionLineIds: string[];
  lines?: ProductionLine[];
}

export interface Operator {
  id: string;
  name: string;
  employeeId: string;
  shift: 'morning' | 'afternoon' | 'night';
}
