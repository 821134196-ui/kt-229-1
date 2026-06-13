export type HierarchyLevel = 'workshop' | 'productionLine' | 'equipment';

export interface HierarchyNodeMetrics {
  oee: number;
  availability: number;
  performance: number;
  quality: number;
  output: number;
  downtime: number;
}

export interface HierarchyNode {
  id: string;
  name: string;
  type: HierarchyLevel;
  parentId?: string;
  children?: HierarchyNode[];
  metrics?: HierarchyNodeMetrics;
  status?: 'running' | 'stopped' | 'idle' | 'maintenance';
  code?: string;
}

export interface TimelineSegment {
  startTime: Date;
  endTime: Date;
  status: 'running' | 'stopped' | 'idle' | 'maintenance';
  duration: number;
  description?: string;
}

export interface BreadcrumbItem {
  level: HierarchyLevel;
  id: string | null;
  label: string;
}

export interface UseHierarchyDrillResult {
  currentLevel: HierarchyLevel;
  selectedWorkshop: HierarchyNode | null;
  selectedProductionLine: HierarchyNode | null;
  selectedEquipment: HierarchyNode | null;
  breadcrumb: BreadcrumbItem[];
  currentData: HierarchyNode[];
  drillDown: (level: HierarchyLevel, id: string) => void;
  drillUp: () => void;
  reset: () => void;
  loading: boolean;
}

export type TimelineStatus = 'running' | 'stopped' | 'idle' | 'maintenance';
