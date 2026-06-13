import { useState, useCallback } from 'react';
import { parseCsv } from '../utils/csvParser';
import { validateProductionRecord, validateDowntimeRecord } from '../utils/fieldValidator';
import { generateBatchRecords, getEquipmentIds } from '../utils/mesStubGenerator';
import type {
  DataImportError,
  DataIngestionResult,
  ImportHistoryItem,
  ProductionRecord,
  DowntimeRecord,
} from '../types';

export function useDataIngestion() {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errors, setErrors] = useState<DataImportError[]>([]);
  const [importedCount, setImportedCount] = useState(0);
  const [importHistory, setImportHistory] = useState<ImportHistoryItem[]>([]);
  const [previewData, setPreviewData] = useState<any[]>([]);

  const addToHistory = useCallback((type: string, count: number, success: boolean) => {
    const newItem: ImportHistoryItem = {
      date: new Date(),
      type,
      count,
      success,
    };
    setImportHistory((prev) => [newItem, ...prev].slice(0, 50));
  }, []);

  const handleCsvUpload = useCallback(
    async (
      file: File,
      type: 'production' | 'downtime'
    ): Promise<DataIngestionResult> => {
      setIsUploading(true);
      setUploadProgress(0);
      setErrors([]);
      setImportedCount(0);

      try {
        setUploadProgress(20);
        const records = await parseCsv(file);
        setUploadProgress(50);

        const allErrors: DataImportError[] = [];
        let validRecords: (ProductionRecord | DowntimeRecord)[] = [];

        records.forEach((record, index) => {
          const rowNumber = index + 1;
          let recordErrors: DataImportError[];

          if (type === 'production') {
            recordErrors = validateProductionRecord(record);
          } else {
            recordErrors = validateDowntimeRecord(record);
          }

          recordErrors = recordErrors.map((err) => ({
            ...err,
            row: rowNumber,
          }));

          if (recordErrors.length > 0) {
            allErrors.push(...recordErrors);
          } else {
            validRecords.push(record as ProductionRecord | DowntimeRecord);
          }
        });

        setUploadProgress(80);
        setErrors(allErrors);
        setImportedCount(validRecords.length);
        setPreviewData(records);

        const result: DataIngestionResult = {
          success: allErrors.length === 0,
          recordsImported: validRecords.length,
          errors: allErrors,
          warnings:
            allErrors.length > 0
              ? [`发现 ${allErrors.length} 条错误，只有 ${validRecords.length} 条记录可以导入`]
              : [],
        };

        addToHistory(type, validRecords.length, result.success);
        setUploadProgress(100);

        return result;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '未知错误';
        const result: DataIngestionResult = {
          success: false,
          recordsImported: 0,
          errors: [
            {
              row: 0,
              field: 'file',
              message: `文件解析失败: ${errorMessage}`,
              value: file.name,
            },
          ],
          warnings: [],
        };
        setErrors(result.errors);
        addToHistory(type, 0, false);
        return result;
      } finally {
        setIsUploading(false);
      }
    },
    [addToHistory]
  );

  const generateMesData = useCallback(
    async (days: number): Promise<DataIngestionResult> => {
      setIsUploading(true);
      setUploadProgress(0);
      setErrors([]);
      setImportedCount(0);

      try {
        setUploadProgress(30);
        const equipmentIds = getEquipmentIds();
        setUploadProgress(50);

        const { production, downtime } = generateBatchRecords(equipmentIds, days);
        setUploadProgress(80);

        const totalRecords = production.length + downtime.length;
        setImportedCount(totalRecords);
        setPreviewData([...production, ...downtime]);

        const result: DataIngestionResult = {
          success: true,
          recordsImported: totalRecords,
          errors: [],
          warnings: [
            `生成了 ${production.length} 条生产记录和 ${downtime.length} 条停机记录`,
          ],
        };

        addToHistory('mes-stub', totalRecords, true);
        setUploadProgress(100);

        return result;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '未知错误';
        const result: DataIngestionResult = {
          success: false,
          recordsImported: 0,
          errors: [
            {
              row: 0,
              field: 'generation',
              message: `数据生成失败: ${errorMessage}`,
              value: null,
            },
          ],
          warnings: [],
        };
        setErrors(result.errors);
        addToHistory('mes-stub', 0, false);
        return result;
      } finally {
        setIsUploading(false);
      }
    },
    [addToHistory]
  );

  const clearPreview = useCallback(() => {
    setPreviewData([]);
    setErrors([]);
    setImportedCount(0);
    setUploadProgress(0);
  }, []);

  return {
    isUploading,
    uploadProgress,
    errors,
    importedCount,
    importHistory,
    previewData,
    handleCsvUpload,
    generateMesData,
    clearPreview,
  };
}

export type UseDataIngestionReturn = ReturnType<typeof useDataIngestion>;
