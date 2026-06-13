import type { ProductionRecord, DowntimeRecord, Shift } from '../../shared/types/production';

export interface DataImportError {
  row: number;
  field: string;
  message: string;
  value: any;
}

export interface DataIngestionResult {
  success: boolean;
  recordsImported: number;
  errors: DataImportError[];
  warnings: string[];
}

export interface FieldMapping {
  sourceField: string;
  targetField: string;
  transform?: (value: any) => any;
}

export interface CsvImportOptions {
  delimiter?: string;
  hasHeader?: boolean;
  encoding?: string;
  fieldMappings?: FieldMapping[];
}

export interface ImportHistoryItem {
  date: Date;
  type: string;
  count: number;
  success: boolean;
}

export { ProductionRecord, DowntimeRecord };
export type { Shift };
