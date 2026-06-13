import Papa from 'papaparse';
import type { DataImportError, CsvImportOptions } from '../types';

export async function parseCsv(
  file: File,
  options?: CsvImportOptions
): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const config: Papa.ParseConfig = {
      header: options?.hasHeader ?? true,
      delimiter: options?.delimiter ?? ',',
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors && results.errors.length > 0) {
          const firstError = results.errors[0];
          reject(new Error(`CSV 解析失败: ${firstError.message}`));
          return;
        }
        let data = results.data as any[];

        if (options?.fieldMappings && options.fieldMappings.length > 0) {
          data = data.map((row) => {
            const mappedRow: Record<string, any> = {};
            options.fieldMappings!.forEach((mapping) => {
              let value = row[mapping.sourceField];
              if (mapping.transform) {
                value = mapping.transform(value);
              }
              mappedRow[mapping.targetField] = value;
            });
            return mappedRow;
          });
        }

        resolve(data);
      },
    };

    Papa.parse(file as unknown as string, config);
  });
}

export function validateRecords(
  records: any[],
  schema: Record<string, string>
): DataImportError[] {
  const errors: DataImportError[] = [];

  records.forEach((record, index) => {
    const rowNumber = index + 1;

    Object.entries(schema).forEach(([field, type]) => {
      const value = record[field];

      if (value === undefined || value === null || value === '') {
        errors.push({
          row: rowNumber,
          field,
          message: `字段 '${field}' 为必填项`,
          value,
        });
        return;
      }

      switch (type) {
        case 'number':
          if (isNaN(Number(value))) {
            errors.push({
              row: rowNumber,
              field,
              message: `字段 '${field}' 必须是数字`,
              value,
            });
          }
          break;
        case 'date':
          if (isNaN(new Date(value).getTime())) {
            errors.push({
              row: rowNumber,
              field,
              message: `字段 '${field}' 必须是有效的日期`,
              value,
            });
          }
          break;
        case 'string':
          if (typeof value !== 'string' || value.trim() === '') {
            errors.push({
              row: rowNumber,
              field,
              message: `字段 '${field}' 必须是字符串`,
              value,
            });
          }
          break;
        case 'boolean':
          if (typeof value !== 'boolean') {
            errors.push({
              row: rowNumber,
              field,
              message: `字段 '${field}' 必须是布尔值`,
              value,
            });
          }
          break;
      }
    });
  });

  return errors;
}
