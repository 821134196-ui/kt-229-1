import React, { useState } from 'react';
import {
  AlertTriangle,
  FileText,
  Download,
  Calendar,
  FileSpreadsheet,
  FileIcon,
  History,
} from 'lucide-react';
import {
  useReportExport,
  ReportGenerator,
  DailyReport,
  WeeklyReport,
  TopReasonsReport,
} from '@/modules/report-export';
import { Button } from '@/shared/components';
import { SkeletonCard } from '@/shared/components/Loading';
import { cn } from '@/lib/utils';
import type { ReportType, ExportFormat, ReportConfig } from '@/modules/report-export';

const ReportCenter: React.FC = () => {
  const [error, setError] = useState<Error | null>(null);
  const [activeTab, setActiveTab] = useState<ReportType>('daily');
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('pdf');

  const { reportData, reportHistory, isGenerating, exportProgress, generateReport, exportReport } =
    useReportExport();

  const [isExporting, setIsExporting] = useState(false);

  const tabs: { id: ReportType; label: string; icon: React.ReactNode }[] = [
    { id: 'daily', label: '日报', icon: <Calendar className="w-4 h-4" /> },
    { id: 'weekly', label: '周报', icon: <FileText className="w-4 h-4" /> },
    { id: 'topReasons', label: 'Top原因报表', icon: <FileSpreadsheet className="w-4 h-4" /> },
  ];

  const exportFormats: { id: ExportFormat; label: string; icon: React.ReactNode; color: string }[] = [
    { id: 'pdf', label: 'PDF', icon: <FileIcon className="w-4 h-4" />, color: 'bg-red-500 hover:bg-red-600' },
    { id: 'excel', label: 'Excel', icon: <FileSpreadsheet className="w-4 h-4" />, color: 'bg-emerald-500 hover:bg-emerald-600' },
    { id: 'csv', label: 'CSV', icon: <FileText className="w-4 h-4" />, color: 'bg-blue-500 hover:bg-blue-600' },
  ];

  const handleGenerate = async (config: ReportConfig) => {
    try {
      await generateReport(config);
    } catch (e) {
      setError(e instanceof Error ? e : new Error('生成报表失败'));
    }
  };

  const handleExport = async (format?: ExportFormat) => {
    try {
      setIsExporting(true);
      await exportReport(format ?? selectedFormat);
    } catch (e) {
      setError(e instanceof Error ? e : new Error('导出失败'));
    } finally {
      setIsExporting(false);
    }
  };

  if (error) {
    return (
      <div className="p-6 text-center">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600 font-medium">{error.message}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-bold text-slate-900 border-l-4 border-industrial-600 pl-4 py-1">
          报表中心
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="metric-card sticky top-6">
              <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-industrial-600" />
                报表生成
              </h2>

              <div className="flex flex-col border-b border-slate-200 -mx-6 -mt-6 px-6 mb-6">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      try {
                        setActiveTab(tab.id);
                      } catch (e) {
                        setError(e instanceof Error ? e : new Error('切换标签失败'));
                      }
                    }}
                    className={cn(
                      'flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px',
                      activeTab === tab.id
                        ? 'text-industrial-600 border-industrial-600'
                        : 'text-slate-500 border-transparent hover:text-slate-700'
                    )}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>

              <ReportGenerator
                onGenerate={handleGenerate}
                isGenerating={isGenerating}
                progress={exportProgress}
              />

              {reportData && (
                <div className="mt-6 pt-6 border-t border-slate-200">
                  <h3 className="text-sm font-semibold text-slate-700 mb-3">
                    导出格式
                  </h3>
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {exportFormats.map((format) => (
                      <button
                        key={format.id}
                        onClick={() => setSelectedFormat(format.id)}
                        className={cn(
                          'flex flex-col items-center gap-1 p-3 rounded-lg border-2 transition-colors',
                          selectedFormat === format.id
                            ? 'border-industrial-600 bg-industrial-50'
                            : 'border-slate-200 hover:border-slate-300'
                        )}
                      >
                        {format.icon}
                        <span className="text-xs font-medium">{format.label}</span>
                      </button>
                    ))}
                  </div>
                  <Button
                    onClick={() => handleExport()}
                    className="w-full"
                    variant="primary"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    导出 {selectedFormat.toUpperCase()}
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="metric-card">
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-200">
                <h2 className="text-lg font-semibold text-slate-800">
                  {tabs.find((t) => t.id === activeTab)?.label}预览
                </h2>
                {reportData && (
                  <div className="flex gap-2">
                    {exportFormats.map((format) => (
                      <Button
                        key={format.id}
                        onClick={() => handleExport(format.id)}
                        size="sm"
                        className={cn('text-white', format.color)}
                      >
                        <Download className="w-3 h-3 mr-1" />
                        {format.label}
                      </Button>
                    ))}
                  </div>
                )}
              </div>

              {isGenerating ? (
                <div className="space-y-4">
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className="h-16 bg-slate-100 rounded animate-pulse"
                    />
                  ))}
                </div>
              ) : !reportData ? (
                <div className="text-center py-16 text-slate-500">
                  <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg">请在左侧配置并生成报表</p>
                </div>
              ) : (
                <div className="min-h-96">
                  {activeTab === 'daily' && <DailyReport data={reportData} onExport={handleExport} isExporting={isExporting} />}
                  {activeTab === 'weekly' && <WeeklyReport data={reportData} onExport={handleExport} isExporting={isExporting} />}
                  {activeTab === 'topReasons' && (
                    <TopReasonsReport reasons={reportData.topReasons ?? []} onExport={handleExport} isExporting={isExporting} />
                  )}
                </div>
              )}
            </div>

            <div className="metric-card">
              <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <History className="w-5 h-5 text-industrial-600" />
                导出历史记录
              </h2>

              {isGenerating ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="h-12 bg-slate-100 rounded animate-pulse"
                    />
                  ))}
                </div>
              ) : reportHistory.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>暂无导出记录</p>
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
                          报表类型
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                          格式
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                          状态
                        </th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700">
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportHistory.slice(0, 10).map((item) => (
                        <tr
                          key={item.id}
                          className="border-b border-slate-100 hover:bg-slate-50"
                        >
                          <td className="py-3 px-4 text-sm text-slate-600">
                            {new Date(item.createdAt).toLocaleString('zh-CN')}
                          </td>
                          <td className="py-3 px-4 text-sm text-slate-600">
                            {item.type === 'daily'
                              ? '日报'
                              : item.type === 'weekly'
                              ? '周报'
                              : 'Top原因报表'}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-white',
                                item.format === 'pdf' && 'bg-red-500',
                                item.format === 'excel' && 'bg-emerald-500',
                                item.format === 'csv' && 'bg-blue-500'
                              )}
                            >
                              {item.format.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
                                item.status === 'completed'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : item.status === 'generating'
                                  ? 'bg-amber-100 text-amber-700'
                                  : 'bg-red-100 text-red-700'
                              )}
                            >
                              {item.status === 'completed' ? '成功' : item.status === 'generating' ? '生成中' : '失败'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            {item.status === 'completed' && (
                              <Button size="sm" variant="secondary">
                                <Download className="w-3 h-3 mr-1" />
                                下载
                              </Button>
                            )}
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

export default ReportCenter;
