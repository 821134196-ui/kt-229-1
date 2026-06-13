import type { OeeResult } from '@/shared/types/oee';

export interface OeeTarget {
  id: string;
  name: string;
  targetValue: number;
  currentValue: number;
  startDate: Date;
  endDate: Date;
  equipmentIds?: string[];
}

export interface ImprovementRecord {
  id: string;
  description: string;
  beforeValue: number;
  afterValue: number;
  implementDate: Date;
  owner: string;
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
}

export interface TargetProgress {
  targetId: string;
  currentValue: number;
  targetValue: number;
  progress: number;
  trend: 'up' | 'down' | 'stable';
}

export interface ImprovementComparison {
  recordId: string;
  description: string;
  beforeValue: number;
  afterValue: number;
  improvement: number;
  improvementPercentage: number;
}

export type { OeeResult };
