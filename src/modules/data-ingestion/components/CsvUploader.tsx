import React, { useState, useRef, useCallback } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle, X } from 'lucide-react';
import type { DataImportError } from '../types';

interface CsvUploaderProps {
  onUpload: (file: File, type: 'production' | 'downtime') => Promise<void>;
  isUploading?: boolean;
  uploadProgress?: number;
  errors?: DataImportError[];
}

export const CsvUploader: React.FC<CsvUploaderProps> = ({
  onUpload,
  isUploading = false,
  uploadProgress = 0,
  errors = [],
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [recordType, setRecordType] = useState<'production' | 'downtime'>('production');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.name.endsWith('.csv')) {
        setSelectedFile(file);
      }
    }
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
    }
  }, []);

  const handleUpload = useCallback(async () => {
    if (selectedFile) {
      await onUpload(selectedFile, recordType);
    }
  }, [selectedFile, recordType, onUpload]);

  const clearSelectedFile = useCallback(() => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <Upload className="w-5 h-5 text-blue-400" />
        CSV 数据上传
      </h3>

      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-300 mb-2">
          数据类型
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setRecordType('production')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              recordType === 'production'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            生产记录
          </button>
          <button
            type="button"
            onClick={() => setRecordType('downtime')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              recordType === 'downtime'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            停机记录
          </button>
        </div>
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-blue-400 bg-blue-500/10'
            : 'border-slate-600 hover:border-slate-500 bg-slate-900/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileSelect}
          className="hidden"
        />

        {selectedFile ? (
          <div className="flex items-center justify-center gap-3">
            <FileText className="w-8 h-8 text-green-400" />
            <div className="text-left">
              <p className="text-white font-medium">{selectedFile.name}</p>
              <p className="text-slate-400 text-sm">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                clearSelectedFile();
              }}
              className="p-1 hover:bg-slate-700 rounded transition-colors"
            >
              <X className="w-5 h-5 text-slate-400 hover:text-red-400" />
            </button>
          </div>
        ) : (
          <div>
            <Upload className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <p className="text-slate-300 mb-1">拖拽 CSV 文件到此处</p>
            <p className="text-slate-500 text-sm">或点击选择文件</p>
          </div>
        )}
      </div>

      {isUploading && (
        <div className="mt-4">
          <div className="flex justify-between text-sm text-slate-300 mb-1">
            <span>上传进度</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {errors.length > 0 && (
        <div className="mt-4 p-4 bg-red-900/30 border border-red-700 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span className="text-red-300 font-medium">
              发现 {errors.length} 条错误
            </span>
          </div>
          <div className="max-h-40 overflow-y-auto space-y-1">
            {errors.slice(0, 5).map((error, index) => (
              <div key={index} className="text-sm text-red-200">
                第 {error.row} 行 - {error.field}: {error.message}
              </div>
            ))}
            {errors.length > 5 && (
              <div className="text-sm text-red-300">
                ...还有 {errors.length - 5} 条错误
              </div>
            )}
          </div>
        </div>
      )}

      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={handleUpload}
          disabled={!selectedFile || isUploading}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 disabled:bg-slate-600 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          {isUploading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              上传中...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              上传并解析
            </>
          )}
        </button>
        {selectedFile && (
          <button
            type="button"
            onClick={clearSelectedFile}
            className="px-4 py-2 bg-slate-700 text-slate-300 rounded-md font-medium hover:bg-slate-600 transition-colors"
          >
            清除
          </button>
        )}
      </div>

      <div className="mt-4 p-3 bg-slate-900/50 rounded-md border border-slate-700">
        <h4 className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-green-400" />
          CSV 格式说明
        </h4>
        <div className="text-xs text-slate-400 space-y-1">
          {recordType === 'production' ? (
            <>
              <p>• 生产记录字段: equipmentId, timestamp, shift, operatorId, outputQuantity, goodQuantity, defectQuantity, plannedProductionTime, actualRunTime, plannedDowntime</p>
              <p>• shift 可选值: morning, afternoon, night</p>
            </>
          ) : (
            <>
              <p>• 停机记录字段: equipmentId, startTime, endTime, duration, reasonCode, reasonCategory, description, isPlanned, operatorId</p>
              <p>• isPlanned 可选值: true, false</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CsvUploader;
