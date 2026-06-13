import React, { useState, useMemo } from 'react';
import { Table, AlertTriangle, Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { DataImportError } from '../types';

interface DataPreviewProps {
  data: any[];
  errors?: DataImportError[];
  onConfirm?: () => void;
  onCancel?: () => void;
  isLoading?: boolean;
}

export const DataPreview: React.FC<DataPreviewProps> = ({
  data,
  errors = [],
  onConfirm,
  onCancel,
  isLoading = false,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const columns = useMemo(() => {
    if (data.length === 0) return [];
    return Object.keys(data[0]);
  }, [data]);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, currentPage]);

  const totalPages = Math.ceil(data.length / pageSize);

  const errorRows = useMemo(() => {
    const rows = new Set<number>();
    errors.forEach((err) => rows.add(err.row));
    return rows;
  }, [errors]);

  const getFieldErrors = (rowIndex: number, field: string): DataImportError[] => {
    const actualRow = (currentPage - 1) * pageSize + rowIndex + 1;
    return errors.filter((err) => err.row === actualRow && err.field === field);
  };

  const hasRowErrors = (rowIndex: number): boolean => {
    const actualRow = (currentPage - 1) * pageSize + rowIndex + 1;
    return errorRows.has(actualRow);
  };

  const formatValue = (value: any): string => {
    if (value === null || value === undefined) return '-';
    if (value instanceof Date) return value.toLocaleString();
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  };

  if (data.length === 0) {
    return (
      <div className="bg-slate-800 rounded-lg border border-slate-700 p-8 text-center">
        <Table className="w-12 h-12 text-slate-500 mx-auto mb-3" />
        <p className="text-slate-400">暂无预览数据</p>
        <p className="text-slate-500 text-sm mt-1">上传 CSV 文件或生成 MES 数据后在此预览</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
      <div className="p-4 border-b border-slate-700 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Table className="w-5 h-5 text-blue-400" />
          数据预览
          <span className="text-sm font-normal text-slate-400">
            (共 {data.length} 条记录)
          </span>
        </h3>
        {errors.length > 0 && (
          <div className="flex items-center gap-2 text-amber-400">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm">{errors.length} 条错误</span>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-900">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-slate-400 w-16">行号</th>
              <th className="px-4 py-3 text-left font-medium text-slate-400 w-16">状态</th>
              {columns.map((col) => (
                <th key={col} className="px-4 py-3 text-left font-medium text-slate-400 whitespace-nowrap">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row, rowIndex) => {
              const rowHasErrors = hasRowErrors(rowIndex);
              return (
                <tr
                  key={rowIndex}
                  className={`border-t border-slate-700 ${
                    rowHasErrors ? 'bg-red-900/20' : 'hover:bg-slate-700/50'
                  }`}
                >
                  <td className="px-4 py-3 text-slate-400">
                    {(currentPage - 1) * pageSize + rowIndex + 1}
                  </td>
                  <td className="px-4 py-3">
                    {rowHasErrors ? (
                      <AlertTriangle className="w-4 h-4 text-red-400" />
                    ) : (
                      <Check className="w-4 h-4 text-green-400" />
                    )}
                  </td>
                  {columns.map((col) => {
                    const fieldErrors = getFieldErrors(rowIndex, col);
                    return (
                      <td
                        key={col}
                        className={`px-4 py-3 ${
                          fieldErrors.length > 0 ? 'text-red-300' : 'text-slate-300'
                        }`}
                      >
                        <div className="relative group">
                          <span className="whitespace-nowrap">
                            {formatValue(row[col])}
                          </span>
                          {fieldErrors.length > 0 && (
                            <div className="absolute left-0 top-full mt-1 z-10 hidden group-hover:block">
                              <div className="bg-red-900 border border-red-700 rounded px-2 py-1 text-xs text-red-200 whitespace-nowrap shadow-lg">
                                {fieldErrors.map((err, i) => (
                                  <div key={i}>{err.message}</div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="p-4 border-t border-slate-700 flex items-center justify-between">
        <div className="text-sm text-slate-400">
          显示 {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, data.length)} 条，
          共 {data.length} 条
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-2 rounded-md bg-slate-700 text-slate-300 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm text-slate-300 px-2">
            {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="p-2 rounded-md bg-slate-700 text-slate-300 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {(onConfirm || onCancel) && (
        <div className="p-4 border-t border-slate-700 flex justify-end gap-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 bg-slate-700 text-slate-300 rounded-md font-medium hover:bg-slate-600 transition-colors flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              取消
            </button>
          )}
          {onConfirm && (
            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoading || errors.length > 0}
              className="px-4 py-2 bg-green-600 text-white rounded-md font-medium hover:bg-green-700 disabled:bg-slate-600 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              确认导入
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default DataPreview;
