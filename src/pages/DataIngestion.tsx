import React, { useState } from 'react';
import {
  Upload,
  Database,
  FileText,
  History,
  Settings,
  AlertTriangle,
  CheckCircle,
  Info,
  RefreshCw,
} from 'lucide-react';
import {
  useDataIngestion,
  CsvUploader,
  DataPreview,
  MesStubSimulator,
} from '@/modules/data-ingestion';
import { Button } from '@/shared/components';
import { ContentLoader, SkeletonCard } from '@/shared/components/Loading';
import { cn } from '@/lib/utils';

const DataIngestion: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'csv' | 'mes'>('csv');
  const [recordType, setRecordType] = useState<'production' | 'downtime'>('production');
  const [error, setError] = useState<Error | null>(null);

  const {
    isUploading,
    uploadProgress,
    errors,
    importedCount,
    importHistory,
    previewData,
    handleCsvUpload,
    generateMesData,
    clearPreview,
  } = useDataIngestion();

  const dataSources = [
    {
      icon: <Database className="w-5 h-5" />,
      name: 'MES 系统',
      description: '实时生产执行系统数据对接',
      status: 'active',
    },
    {
      icon: <FileText className="w-5 h-5" />,
      name: 'CSV 文件',
      description: '批量导入生产和停机记录',
      status: 'active',
    },
    {
      icon: <RefreshCw className="w-5 h-5" />,
      name: 'API 接口',
      description: 'REST API 实时数据同步',
      status: 'pending',
    },
  ];

  const importConfig = [
    {
      label: '自动验证数据',
      description: '导入前自动校验字段格式和范围',
      enabled: true,
    },
    {
      label: '跳过错误记录',
      description: '遇到错误时跳过并继续导入',
      enabled: true,
    },
    {
      label: '去重处理',
      description: '自动检测并跳过重复记录',
      enabled: false,
    },
  ];

  const handleTabClick = (tab: 'csv' | 'mes') => {
    try {
      setActiveTab(tab);
      clearPreview();
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e : new Error('切换标签失败'));
    }
  };

  if (error) {
    return (
      <div className="p-6 text-center">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600 font-medium">{error.message}</p>
        <Button onClick={() => setError(null)} className="mt-4">
          重试
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-bold text-slate-900 border-l-4 border-industrial-600 pl-4 py-1">
          数据接入管理
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <div className="metric-card">
              <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Database className="w-5 h-5 text-industrial-600" />
                数据来源
              </h2>
              <div className="space-y-3">
                {dataSources.map((source, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg"
                  >
                    <div
                      className={cn(
                        'p-2 rounded-lg',
                        source.status === 'active'
                          ? 'bg-emerald-100 text-emerald-600'
                          : 'bg-slate-200 text-slate-500'
                      )}
                    >
                      {source.icon}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-slate-800">
                        {source.name}
                      </p>
                      <p className="text-sm text-slate-500">
                        {source.description}
                      </p>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 mt-1 text-xs px-2 py-0.5 rounded-full',
                          source.status === 'active'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        )}
                      >
                        {source.status === 'active' ? (
                          <>
                            <CheckCircle className="w-3 h-3" />
                            可用
                          </>
                        ) : (
                          <>
                            <Info className="w-3 h-3" />
                            待开发
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="metric-card">
              <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5 text-industrial-600" />
                导入配置
              </h2>
              <div className="space-y-4">
                {importConfig.map((config, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between"
                  >
                    <div>
                      <p className="font-medium text-slate-800 text-sm">
                        {config.label}
                      </p>
                      <p className="text-xs text-slate-500">
                        {config.description}
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        defaultChecked={config.enabled}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-industrial-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-industrial-600"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-6">
            <div className="metric-card">
              <div className="flex border-b border-slate-200 -mx-6 -mt-6 px-6 mb-6">
                <button
                  onClick={() => handleTabClick('csv')}
                  className={cn(
                    'px-6 py-4 font-medium text-sm border-b-2 -mb-px transition-colors flex items-center gap-2',
                    activeTab === 'csv'
                      ? 'border-industrial-600 text-industrial-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  )}
                >
                  <Upload className="w-4 h-4" />
                  CSV 导入
                </button>
                <button
                  onClick={() => handleTabClick('mes')}
                  className={cn(
                    'px-6 py-4 font-medium text-sm border-b-2 -mb-px transition-colors flex items-center gap-2',
                    activeTab === 'mes'
                      ? 'border-industrial-600 text-industrial-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  )}
                >
                  <Database className="w-4 h-4" />
                  MES Stub 模拟
                </button>
              </div>

              {activeTab === 'csv' ? (
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-slate-700">
                      数据类型:
                    </span>
                    <div className="flex gap-2">
                      {['production', 'downtime'].map((type) => (
                        <button
                          key={type}
                          onClick={() => setRecordType(type as 'production' | 'downtime')}
                          className={cn(
                            'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                            recordType === type
                              ? 'bg-industrial-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          )}
                        >
                          {type === 'production' ? '生产记录' : '停机记录'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {isUploading && <ContentLoader rows={3} />}

                  <CsvUploader
                    onUpload={async (file, type) => {
                      try {
                        await handleCsvUpload(file, type);
                      } catch (e) {
                        setError(e instanceof Error ? e : new Error('上传失败'));
                      }
                    }}
                    isUploading={isUploading}
                    uploadProgress={uploadProgress}
                    errors={errors}
                  />

                  {previewData.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-slate-800">
                          数据预览
                        </h3>
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-slate-500">
                            共 {previewData.length} 条记录
                          </span>
                          {importedCount > 0 && (
                            <span className="text-sm text-emerald-600 flex items-center gap-1">
                              <CheckCircle className="w-4 h-4" />
                              成功导入 {importedCount} 条
                            </span>
                          )}
                          {errors.length > 0 && (
                            <span className="text-sm text-red-600 flex items-center gap-1">
                              <AlertTriangle className="w-4 h-4" />
                              {errors.length} 条错误
                            </span>
                          )}
                        </div>
                      </div>
                      <DataPreview
                        data={previewData}
                        errors={errors}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  <MesStubSimulator
                    onGenerate={async (days) => {
                      try {
                        return await generateMesData(days);
                      } catch (e) {
                        setError(e instanceof Error ? e : new Error('生成失败'));
                        return {
                          success: false,
                          recordsImported: 0,
                          errors: [],
                          warnings: [],
                        };
                      }
                    }}
                    isGenerating={isUploading}
                  />

                  {previewData.length > 0 && (
                    <div className="metric-card">
                      <h3 className="font-semibold text-slate-800 mb-4">
                        生成数据统计
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="p-4 bg-emerald-50 rounded-lg text-center">
                          <p className="text-2xl font-bold text-emerald-600">
                            {previewData.filter((d) => 'outputQuantity' in d).length}
                          </p>
                          <p className="text-sm text-slate-600">生产记录</p>
                        </div>
                        <div className="p-4 bg-red-50 rounded-lg text-center">
                          <p className="text-2xl font-bold text-red-600">
                            {previewData.filter((d) => 'reasonCode' in d).length}
                          </p>
                          <p className="text-sm text-slate-600">停机记录</p>
                        </div>
                        <div className="p-4 bg-blue-50 rounded-lg text-center">
                          <p className="text-2xl font-bold text-blue-600">
                            {new Set(previewData.map((d) => d.equipmentId)).size}
                          </p>
                          <p className="text-sm text-slate-600">涉及设备</p>
                        </div>
                        <div className="p-4 bg-amber-50 rounded-lg text-center">
                          <p className="text-2xl font-bold text-amber-600">
                            {importedCount}
                          </p>
                          <p className="text-sm text-slate-600">总记录数</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="metric-card">
              <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <History className="w-5 h-5 text-industrial-600" />
                导入历史记录
              </h2>
              {importHistory.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>暂无导入记录</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                          时间
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                          类型
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                          记录数
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                          状态
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {importHistory.map((item, index) => (
                        <tr
                          key={index}
                          className="border-b border-slate-100 hover:bg-slate-50"
                        >
                          <td className="py-3 px-4 text-sm text-slate-600">
                            {item.date.toLocaleString('zh-CN')}
                          </td>
                          <td className="py-3 px-4 text-sm text-slate-600">
                            {item.type === 'production'
                              ? '生产记录'
                              : item.type === 'downtime'
                              ? '停机记录'
                              : 'MES 模拟'}
                          </td>
                          <td className="py-3 px-4 text-sm font-medium text-slate-800">
                            {item.count}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
                                item.success
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-red-100 text-red-700'
                              )}
                            >
                              {item.success ? (
                                <>
                                  <CheckCircle className="w-3 h-3" />
                                  成功
                                </>
                              ) : (
                                <>
                                  <AlertTriangle className="w-3 h-3" />
                                  失败
                                </>
                              )}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataIngestion;
