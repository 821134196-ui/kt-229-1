import type { DataImportError, ProductionRecord, DowntimeRecord } from '../types';

const SHIFTS: ProductionRecord['shift'][] = ['morning', 'afternoon', 'night'];

export function validateRequired(value: any, fieldName: string): string | null {
  if (value === undefined || value === null || value === '' || (typeof value === 'number' && isNaN(value))) {
    return `字段 '${fieldName}' 为必填项`;
  }
  return null;
}

export function validateNumber(value: any, fieldName: string): string | null {
  if (value === undefined || value === null || value === '') return null;
  if (isNaN(Number(value))) {
    return `字段 '${fieldName}' 必须是有效数字`;
  }
  return null;
}

export function validateDate(value: any, fieldName: string): string | null {
  if (value === undefined || value === null || value === '') return null;
  const date = new Date(value);
  if (isNaN(date.getTime())) {
    return `字段 '${fieldName}' 必须是有效日期`;
  }
  return null;
}

export function validateEnum(
  value: any,
  fieldName: string,
  allowedValues: string[]
): string | null {
  if (value === undefined || value === null || value === '') return null;
  if (!allowedValues.includes(String(value))) {
    return `字段 '${fieldName}' 必须是以下值之一: ${allowedValues.join(', ')}`;
  }
  return null;
}

export function validateProductionRecord(record: any): DataImportError[] {
  const errors: DataImportError[] = [];

  const validators: Array<{ field: string; validate: (value: any) => string | null }> = [
    { field: 'equipmentId', validate: (v) => validateRequired(v, 'equipmentId') },
    { field: 'timestamp', validate: (v) => validateRequired(v, 'timestamp') || validateDate(v, 'timestamp') },
    { field: 'shift', validate: (v) => validateRequired(v, 'shift') || validateEnum(v, 'shift', SHIFTS) },
    { field: 'operatorId', validate: (v) => validateRequired(v, 'operatorId') },
    { field: 'outputQuantity', validate: (v) => validateRequired(v, 'outputQuantity') || validateNumber(v, 'outputQuantity') },
    { field: 'goodQuantity', validate: (v) => validateRequired(v, 'goodQuantity') || validateNumber(v, 'goodQuantity') },
    { field: 'defectQuantity', validate: (v) => validateRequired(v, 'defectQuantity') || validateNumber(v, 'defectQuantity') },
    { field: 'plannedProductionTime', validate: (v) => validateRequired(v, 'plannedProductionTime') || validateNumber(v, 'plannedProductionTime') },
    { field: 'actualRunTime', validate: (v) => validateRequired(v, 'actualRunTime') || validateNumber(v, 'actualRunTime') },
    { field: 'plannedDowntime', validate: (v) => validateRequired(v, 'plannedDowntime') || validateNumber(v, 'plannedDowntime') },
  ];

  validators.forEach(({ field, validate }) => {
    const error = validate(record[field]);
    if (error) {
      errors.push({
        row: 0,
        field,
        message: error,
        value: record[field],
      });
    }
  });

  if (record.outputQuantity !== undefined && record.goodQuantity !== undefined && record.defectQuantity !== undefined) {
    const output = Number(record.outputQuantity);
    const good = Number(record.goodQuantity);
    const defect = Number(record.defectQuantity);
    if (good + defect > output) {
      errors.push({
        row: 0,
        field: 'outputQuantity',
        message: '良品数量 + 缺陷数量 不能大于 产出数量',
        value: record.outputQuantity,
      });
    }
  }

  return errors;
}

export function validateDowntimeRecord(record: any): DataImportError[] {
  const errors: DataImportError[] = [];

  const validators: Array<{ field: string; validate: (value: any) => string | null }> = [
    { field: 'equipmentId', validate: (v) => validateRequired(v, 'equipmentId') },
    { field: 'startTime', validate: (v) => validateRequired(v, 'startTime') || validateDate(v, 'startTime') },
    { field: 'endTime', validate: (v) => validateRequired(v, 'endTime') || validateDate(v, 'endTime') },
    { field: 'duration', validate: (v) => validateRequired(v, 'duration') || validateNumber(v, 'duration') },
    { field: 'reasonCode', validate: (v) => validateRequired(v, 'reasonCode') },
    { field: 'reasonCategory', validate: (v) => validateRequired(v, 'reasonCategory') },
    { field: 'description', validate: (v) => validateRequired(v, 'description') },
    { field: 'isPlanned', validate: (v) => validateRequired(v, 'isPlanned') },
  ];

  validators.forEach(({ field, validate }) => {
    const error = validate(record[field]);
    if (error) {
      errors.push({
        row: 0,
        field,
        message: error,
        value: record[field],
      });
    }
  });

  if (record.startTime !== undefined && record.endTime !== undefined) {
    const start = new Date(record.startTime).getTime();
    const end = new Date(record.endTime).getTime();
    if (start >= end) {
      errors.push({
        row: 0,
        field: 'endTime',
        message: '结束时间必须晚于开始时间',
        value: record.endTime,
      });
    }
  }

  return errors;
}
