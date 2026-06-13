import { useMemo } from 'react';
import type { ReportData, ExportFormat } from '../types';
import { industrialColors } from '@/modules/visualization/themes/industrialTheme';
import { OeeTrendChart } from '@/modules/visualization';
import type { OeeTrendData } from '@/modules/visualization/types';

interface WeeklyReportProps {
  data: ReportData;
  onExport: (format: ExportFormat) => void;
  isExporting: boolean;
  className?: string;
}

export function WeeklyReport({ data, onExport, isExporting, className = '' }: WeeklyReportProps) {
  const { summary, oeeTrend, weeklyComparison, shiftComparison, suggestions } = data;

  const formatDateRange = (start: Date, end: Date) => {
    const startStr = new Date(start).toLocaleDateString('zh-CN', {
      month: 'long',
      day: 'numeric',
    });
    const endStr = new Date(end).toLocaleDateString('zh-CN', {
      month: 'long',
      day: 'numeric',
    });
    return `${startStr} - ${endStr}`;
  };

  const getChangeColor = (value: number) => {
    if (value > 0) return 'text-green-600 dark:text-green-400';
    if (value < 0) return 'text-red-600 dark:text-red-400';
    return 'text-slate-600 dark:text-slate-400';
  };

  const getChangeIcon = (value: number) => {
    if (value > 0) return '↑';
    if (value < 0) return '↓';
    return '→';
  };

  const getImpactColor = (impact: string) => {
    const colors: Record<string, string> = {
      high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
      medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
      low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    };
    return colors[impact] || colors.low;
  };

  const getImpactLabel = (impact: string) => {
    const labels: Record<string, string> = {
      high: '高影响',
      medium: '中影响',
      low: '低影响',
    };
    return labels[impact] || impact;
  };

  const trendData = useMemo<OeeTrendData[]>(() => {
    if (!oeeTrend) return [];
    return oeeTrend.map((item) => ({
      timestamp: item.timestamp,
      oee: item.oee,
      availability: item.availability,
      performance: item.performance,
      quality: item.quality,
    }));
  }, [oeeTrend]);

  const comparisonMetrics = weeklyComparison
    ? [
        {
          label: 'OEE',
          current: weeklyComparison.currentWeek.oee,
          previous: weeklyComparison.previousWeek.oee,
          change: weeklyComparison.change.oee,
        },
        {
          label: '可用率',
          current: weeklyComparison.currentWeek.availability,
          previous: weeklyComparison.previousWeek.availability,
          change: weeklyComparison.change.availability,
        },
        {
          label: '表现性',
          current: weeklyComparison.currentWeek.performance,
          previous: weeklyComparison.previousWeek.performance,
          change: weeklyComparison.change.performance,
        },
        {
          label: '质量率',
          current: weeklyComparison.currentWeek.quality,
          previous: weeklyComparison.previousWeek.quality,
          change: weeklyComparison.change.quality,
        },
      ]
    : [];

  return (
    <div className={`bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden ${className}`}>
      <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">📊</span>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                OEE 周报
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {formatDateRange(data.config.startDate, data.config.endDate)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
              生成时间: {new Date(data.generatedAt).toLocaleString('zh-CN')}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onExport('pdf')}
              disabled={isExporting}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              <span>📄</span>
              {isExporting ? '导出中...' : 'PDF'}
            </button>
            <button
              onClick={() => onExport('excel')}
              disabled={isExporting}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              <span>📊</span>
              Excel
            </button>
            <button
              onClick={() => onExport('csv')}
              disabled={isExporting}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              <span>📋</span>
              CSV
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {weeklyComparison && (
          <div>
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
              周环比对比
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {comparisonMetrics.map((metric) => (
                <div
                  key={metric.label}
                  className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700"
                >
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                    {metric.label}
                  </p>
                  <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                    {metric.current.toFixed(1)}%
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      上周: {metric.previous.toFixed(1)}%
                    </span>
                    <span className={`text-xs font-medium ${getChangeColor(metric.change)}`}>
                      {getChangeIcon(metric.change)} {Math.abs(metric.change).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {trendData.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
              本周 OEE 趋势
            </h3>
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
              <OeeTrendChart
                data={trendData}
                height={300}
                targetValue={summary.targetOee || 85}
                showLegend={true}
              />
            </div>
          </div>
        )}

        {shiftComparison && shiftComparison.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
              班次对比
            </h3>
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      班次
                    </th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      OEE
                    </th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      可用率
                    </th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      表现性
                    </th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      质量率
                    </th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      产量
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {shiftComparison.map((shift, index) => (
                    <tr
                      key={index}
                      className="border-b border-slate-200 dark:border-slate-700 last:border-b-0 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="py-3 px-4 text-sm font-medium text-slate-800 dark:text-slate-200">
                        {shift.shift}
                      </td>
                      <td className="py-3 px-4 text-sm font-medium text-right text-slate-800 dark:text-slate-200">
                        {shift.oee.toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-sm text-right text-slate-700 dark:text-slate-300">
                        {shift.availability.toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-sm text-right text-slate-700 dark:text-slate-300">
                        {shift.performance.toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-sm text-right text-slate-700 dark:text-slate-300">
                        {shift.quality.toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-sm font-medium text-right text-slate-800 dark:text-slate-200">
                        {shift.output.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {suggestions && suggestions.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
              改善建议
            </h3>
            <div className="space-y-3">
              {suggestions.map((suggestion) => (
                <div
                  key={suggestion.id}
                  className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">💡</span>
                        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {suggestion.title}
                        </h4>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getImpactColor(suggestion.impact)}`}>
                          {getImpactLabel(suggestion.impact)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {suggestion.description}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        预期提升
                      </p>
                      <p className="text-lg font-bold text-green-600 dark:text-green-400">
                        +{suggestion.expectedImprovement}%
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
