export type ReportType = 'daily' | 'weekly' | 'custom' | 'topReasons';

export type ReportSection =
  | 'summary'
  | 'oee-trend'
  | 'downtime-pareto'
  | 'top-reasons'
  | 'shift-comparison'
  | 'equipment-ranking';

export type ExportFormat = 'pdf' | 'excel' | 'csv';

export interface ReportConfig {
  type: ReportType;
  startDate: Date;
  endDate: Date;
  equipmentIds?: string[];
  sections?: ReportSection[];
}

export interface ReportHistoryItem {
  id: string;
  type: ReportType;
  format: ExportFormat;
  createdAt: Date;
  startDate: Date;
  endDate: Date;
  filename: string;
  status: 'generating' | 'completed' | 'failed';
}

export interface OeeSummary {
  oee: number;
  availability: number;
  performance: number;
  quality: number;
  targetOee?: number;
}

export interface LossBreakdownItem {
  name: string;
  duration: number;
  percentage: number;
  color: string;
}

export interface TopReasonItem {
  reason: string;
  count: number;
  duration: number;
  percentage: number;
  cumulative: number;
  suggestion: string;
}

export interface EquipmentRankingItem {
  equipmentId: string;
  equipmentName: string;
  oee: number;
  availability: number;
  performance: number;
  quality: number;
  rank: number;
}

export interface ShiftComparisonItem {
  shift: string;
  oee: number;
  availability: number;
  performance: number;
  quality: number;
  output: number;
}

export interface WeeklyComparison {
  currentWeek: OeeSummary;
  previousWeek: OeeSummary;
  change: {
    oee: number;
    availability: number;
    performance: number;
    quality: number;
  };
}

export interface ImprovementSuggestion {
  id: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  expectedImprovement: number;
}

export interface ReportData {
  config: ReportConfig;
  summary: OeeSummary;
  oeeTrend?: Array<{ timestamp: Date; oee: number; availability: number; performance: number; quality: number }>;
  lossBreakdown?: LossBreakdownItem[];
  topReasons?: TopReasonItem[];
  shiftComparison?: ShiftComparisonItem[];
  equipmentRanking?: EquipmentRankingItem[];
  weeklyComparison?: WeeklyComparison;
  suggestions?: ImprovementSuggestion[];
  generatedAt: Date;
}
