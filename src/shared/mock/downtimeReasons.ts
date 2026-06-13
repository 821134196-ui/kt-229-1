import type { DowntimeReason } from '../types/production';

export const mockDowntimeReasons: DowntimeReason[] = [
  { code: 'BRK-001', name: '机械故障', category: '设备故障', color: '#ef4444', isEnabled: true },
  { code: 'BRK-002', name: '电气故障', category: '设备故障', color: '#ef4444', isEnabled: true },
  { code: 'BRK-003', name: '液压系统故障', category: '设备故障', color: '#ef4444', isEnabled: true },
  { code: 'CHG-001', name: '产品换型', category: '换型调整', color: '#f59e0b', isEnabled: true },
  { code: 'CHG-002', name: '模具更换', category: '换型调整', color: '#f59e0b', isEnabled: true },
  { code: 'CHG-003', name: '参数调整', category: '换型调整', color: '#f59e0b', isEnabled: true },
  { code: 'MAT-001', name: '原材料短缺', category: '物料供应', color: '#3b82f6', isEnabled: true },
  { code: 'MAT-002', name: '辅料更换', category: '物料供应', color: '#3b82f6', isEnabled: true },
  { code: 'MAT-003', name: '供料系统故障', category: '物料供应', color: '#3b82f6', isEnabled: true },
  { code: 'QTY-001', name: '首件检验', category: '质量问题', color: '#8b5cf6', isEnabled: true },
  { code: 'QTY-002', name: '质量异常停机', category: '质量问题', color: '#8b5cf6', isEnabled: true },
  { code: 'PLN-001', name: '班前会', category: '计划停机', color: '#10b981', isEnabled: true },
  { code: 'PLN-002', name: '计划保养', category: '计划停机', color: '#10b981', isEnabled: true },
  { code: 'PLN-003', name: '交接班', category: '计划停机', color: '#10b981', isEnabled: true },
  { code: 'OTH-001', name: '待料', category: '其他', color: '#6b7280', isEnabled: true },
  { code: 'OTH-002', name: '停水停电', category: '其他', color: '#6b7280', isEnabled: true },
];
