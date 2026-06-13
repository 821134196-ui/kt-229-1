import { useState, useCallback, useEffect } from 'react';
import type { ReportConfig, ReportData, ExportFormat, ReportHistoryItem } from '../types';
import { ReportBuilder } from '../core/ReportBuilder';
import { PdfExporter } from '../core/PdfExporter';

const HISTORY_STORAGE_KEY = 'oee_report_export_history';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function loadHistory(): ReportHistoryItem[] {
  try {
    const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as ReportHistoryItem[];
      return parsed.map((item) => ({
        ...item,
        createdAt: new Date(item.createdAt),
        startDate: new Date(item.startDate),
        endDate: new Date(item.endDate),
      }));
    }
  } catch {
    console.error('Failed to load report history from localStorage');
  }
  return [];
}

function saveHistory(history: ReportHistoryItem[]): void {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch {
    console.error('Failed to save report history to localStorage');
  }
}

function generateFilename(config: ReportConfig, format: ExportFormat): string {
  const typeNames: Record<string, string> = {
    daily: '日报',
    weekly: '周报',
    custom: '自定义报表',
  };
  const typeName = typeNames[config.type] || '报表';
  const dateStr = new Date().toISOString().split('T')[0];
  const extMap: Record<ExportFormat, string> = {
    pdf: 'pdf',
    excel: 'xlsx',
    csv: 'csv',
  };
  return `OEE${typeName}_${dateStr}.${extMap[format]}`;
}

export function useReportExport() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [exportProgress, setExportProgress] = useState(0);
  const [reportHistory, setReportHistory] = useState<ReportHistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setReportHistory(loadHistory());
  }, []);

  useEffect(() => {
    if (reportHistory.length > 0) {
      saveHistory(reportHistory);
    }
  }, [reportHistory]);

  const generateReport = useCallback(async (config: ReportConfig): Promise<ReportData> => {
    setIsGenerating(true);
    setExportProgress(0);
    setError(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      setExportProgress(20);

      let data: ReportData;
      if (config.type === 'daily') {
        data = ReportBuilder.buildDailyReport(config.startDate, config);
      } else if (config.type === 'weekly') {
        data = ReportBuilder.buildWeeklyReport(config.startDate, config);
      } else {
        data = ReportBuilder.buildCustomReport(config);
      }

      setExportProgress(80);
      await new Promise((resolve) => setTimeout(resolve, 200));
      setExportProgress(100);

      setReportData(data);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : '生成报表失败';
      setError(message);
      throw new Error(message);
    } finally {
      setTimeout(() => {
        setIsGenerating(false);
        setExportProgress(0);
      }, 500);
    }
  }, []);

  const exportReport = useCallback(async (format: ExportFormat): Promise<void> => {
    if (!reportData) {
      throw new Error('请先生成报表数据');
    }

    setIsGenerating(true);
    setExportProgress(0);
    setError(null);

    const filename = generateFilename(reportData.config, format);

    const historyItem: ReportHistoryItem = {
      id: generateId(),
      type: reportData.config.type,
      format,
      createdAt: new Date(),
      startDate: reportData.config.startDate,
      endDate: reportData.config.endDate,
      filename,
      status: 'generating',
    };

    setReportHistory((prev) => [historyItem, ...prev].slice(0, 50));

    try {
      let blob: Blob;

      setExportProgress(30);

      if (format === 'pdf') {
        blob = await PdfExporter.generatePdf(reportData, filename);
      } else if (format === 'excel') {
        blob = await PdfExporter.generateExcel(reportData, filename);
      } else {
        blob = await PdfExporter.generateCsv(reportData, filename);
      }

      setExportProgress(80);

      PdfExporter.downloadPdf(blob, filename);

      setExportProgress(100);

      setReportHistory((prev) =>
        prev.map((item) =>
          item.id === historyItem.id ? { ...item, status: 'completed' } : item
        )
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : '导出失败';
      setError(message);

      setReportHistory((prev) =>
        prev.map((item) =>
          item.id === historyItem.id ? { ...item, status: 'failed' } : item
        )
      );

      throw new Error(message);
    } finally {
      setTimeout(() => {
        setIsGenerating(false);
        setExportProgress(0);
      }, 500);
    }
  }, [reportData]);

  const clearHistory = useCallback(() => {
    setReportHistory([]);
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  }, []);

  const clearReportData = useCallback(() => {
    setReportData(null);
    setError(null);
  }, []);

  return {
    isGenerating,
    reportData,
    exportProgress,
    reportHistory,
    error,
    generateReport,
    exportReport,
    clearHistory,
    clearReportData,
  };
}

export type UseReportExportResult = ReturnType<typeof useReportExport>;
