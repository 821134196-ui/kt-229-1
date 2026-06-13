import type { Workshop, ProductionLine, Equipment, Operator } from '../types/equipment';

export const mockWorkshops: Workshop[] = [
  {
    id: 'ws-001',
    name: '冲压车间',
    productionLineIds: ['pl-001', 'pl-002'],
  },
  {
    id: 'ws-002',
    name: '装配车间',
    productionLineIds: ['pl-003', 'pl-004'],
  },
];

export const mockProductionLines: ProductionLine[] = [
  {
    id: 'pl-001',
    name: '冲压A线',
    workshopId: 'ws-001',
    equipmentIds: ['eq-001', 'eq-002', 'eq-003'],
  },
  {
    id: 'pl-002',
    name: '冲压B线',
    workshopId: 'ws-001',
    equipmentIds: ['eq-004', 'eq-005', 'eq-006'],
  },
  {
    id: 'pl-003',
    name: '装配A线',
    workshopId: 'ws-002',
    equipmentIds: ['eq-007', 'eq-008', 'eq-009'],
  },
  {
    id: 'pl-004',
    name: '装配B线',
    workshopId: 'ws-002',
    equipmentIds: ['eq-010', 'eq-011', 'eq-012'],
  },
];

function getRandomStatus(): 'running' | 'stopped' | 'idle' | 'maintenance' {
  const rand = Math.random();
  if (rand < 0.6) return 'running';
  if (rand < 0.8) return 'idle';
  if (rand < 0.95) return 'stopped';
  return 'maintenance';
}

export const mockEquipment: Equipment[] = [
  { id: 'eq-001', name: '1号冲压机', code: 'CY-001', productionLineId: 'pl-001', workshopId: 'ws-001', standardCycleTime: 1.2, ratedCapacity: 400, status: getRandomStatus() },
  { id: 'eq-002', name: '2号冲压机', code: 'CY-002', productionLineId: 'pl-001', workshopId: 'ws-001', standardCycleTime: 1.5, ratedCapacity: 320, status: getRandomStatus() },
  { id: 'eq-003', name: '3号冲压机', code: 'CY-003', productionLineId: 'pl-001', workshopId: 'ws-001', standardCycleTime: 1.0, ratedCapacity: 480, status: getRandomStatus() },
  { id: 'eq-004', name: '4号冲压机', code: 'CY-004', productionLineId: 'pl-002', workshopId: 'ws-001', standardCycleTime: 1.8, ratedCapacity: 266, status: getRandomStatus() },
  { id: 'eq-005', name: '5号冲压机', code: 'CY-005', productionLineId: 'pl-002', workshopId: 'ws-001', standardCycleTime: 1.3, ratedCapacity: 369, status: getRandomStatus() },
  { id: 'eq-006', name: '6号冲压机', code: 'CY-006', productionLineId: 'pl-002', workshopId: 'ws-001', standardCycleTime: 1.1, ratedCapacity: 436, status: getRandomStatus() },
  { id: 'eq-007', name: '1号装配机器人', code: 'ZP-001', productionLineId: 'pl-003', workshopId: 'ws-002', standardCycleTime: 2.0, ratedCapacity: 240, status: getRandomStatus() },
  { id: 'eq-008', name: '2号装配机器人', code: 'ZP-002', productionLineId: 'pl-003', workshopId: 'ws-002', standardCycleTime: 2.5, ratedCapacity: 192, status: getRandomStatus() },
  { id: 'eq-009', name: '3号装配机器人', code: 'ZP-003', productionLineId: 'pl-003', workshopId: 'ws-002', standardCycleTime: 1.8, ratedCapacity: 266, status: getRandomStatus() },
  { id: 'eq-010', name: '4号装配机器人', code: 'ZP-004', productionLineId: 'pl-004', workshopId: 'ws-002', standardCycleTime: 2.2, ratedCapacity: 218, status: getRandomStatus() },
  { id: 'eq-011', name: '5号装配机器人', code: 'ZP-005', productionLineId: 'pl-004', workshopId: 'ws-002', standardCycleTime: 1.9, ratedCapacity: 252, status: getRandomStatus() },
  { id: 'eq-012', name: '6号装配机器人', code: 'ZP-006', productionLineId: 'pl-004', workshopId: 'ws-002', standardCycleTime: 2.4, ratedCapacity: 200, status: getRandomStatus() },
];

export const mockOperators: Operator[] = [
  { id: 'op-001', name: '张伟', employeeId: 'EMP2024001', shift: 'morning' },
  { id: 'op-002', name: '李娜', employeeId: 'EMP2024002', shift: 'afternoon' },
  { id: 'op-003', name: '王强', employeeId: 'EMP2024003', shift: 'night' },
  { id: 'op-004', name: '刘芳', employeeId: 'EMP2024004', shift: 'morning' },
  { id: 'op-005', name: '陈明', employeeId: 'EMP2024005', shift: 'afternoon' },
];
