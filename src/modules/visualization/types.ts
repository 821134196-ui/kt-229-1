export interface OeeTrendData {
  timestamp: string | number | Date;
  oee: number;
  availability: number;
  performance: number;
  quality: number;
}

export interface ChartDimensions {
  width: number;
  height: number;
  margin?: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

export interface TimeRange {
  start: string | number | Date;
  end: string | number | Date;
}

export interface ParetoData {
  category: string;
  value: number;
  percentage?: number;
  cumulative?: number;
}

export interface RadarData {
  shift: string;
  oee: number;
  availability: number;
  performance: number;
  quality: number;
  output: number;
}

export interface StatusMatrixData {
  equipment: string;
  time: string | number;
  status: 'running' | 'downtime' | 'standby' | 'maintenance';
  duration?: number;
  detail?: string;
}

export interface GaugeData {
  value: number;
  title?: string;
  target?: number;
  unit?: string;
}

export interface TimelineEvent {
  id: string;
  startTime: number;
  endTime: number;
  type: 'running' | 'downtime' | 'standby' | 'maintenance' | 'changeover';
  equipment: string;
  description?: string;
  duration?: number;
}

export interface ChartProps {
  data: unknown[];
  height?: number | string;
  className?: string;
  loading?: boolean;
  showLegend?: boolean;
  onItemClick?: (params: unknown) => void;
}

export type EquipmentStatus = 'running' | 'downtime' | 'standby' | 'maintenance';

export type ShiftType = 'morning' | 'afternoon' | 'night';
