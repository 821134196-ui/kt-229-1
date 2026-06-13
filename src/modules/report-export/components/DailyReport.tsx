import { useMemo } from 'react';
import type { ReportData, ExportFormat } from '../types';
import { industrialColors } from '@/modules/visualization/themes/industrialTheme';

interface DailyReportProps {
  data: ReportData;
  onExport: (format: ExportFormat) => void;
  isExporting: boolean;
  className?: string;
}

export function DailyReport({ data, onExport, isExporting, className = '' }: DailyReportProps) {
  const { summary, lossBreakdown, topReasons, equipmentRanking } = data;

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    });
  };

  const getMetricColor = (value: number, target?: number) => {
    if (target && value >= target) return 'text-green-600 dark:text-green-400';
    if (value >= 80) return 'text-green-600 dark:text-green-400';
    if (value >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getProgressColor = (value: number) => {
    if (value >= 80) return industrialColors.success;
    if (value >= 60) return industrialColors.warning;
    return industrialColors.danger;
  };

  const top5Reasons = useMemo(() => {
    return topReasons?.slice(0, 5) || [];
  }, [topReasons]);

  const metrics = [
    { label: 'OEE', value: summary.oee, target: summary.targetOee, icon: '📊' },
    { label: '可用率', value: summary.availability, icon: '⏱️' },
    { label: '表现性', value: summary.performance, icon: '⚡' },
    { label: '质量率', value: summary.quality, icon: '✅' },
  ];

  return (
    <div className={`bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden ${className}`}>
      <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">📅</span>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                OEE 日报
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {formatDate(data.config.startDate)}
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

      <div className="p-6">
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
            OEE 概览
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">{metric.icon}</span>
                  {metric.target && (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      目标: {metric.target}%
                    </span>
                  )}
                </div>
                <p className={`text-3xl font-bold ${getMetricColor(metric.value, metric.target)}`}>
                  {metric.value.toFixed(1)}%
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {metric.label}
                </p>
                <div className="mt-3 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, metric.value)}%`,
                      backgroundColor: getProgressColor(metric.value),
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {lossBreakdown && lossBreakdown.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
              六大损失分解
            </h3>
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
              <div className="space-y-3">
                {lossBreakdown.map((loss, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: loss.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-slate-700 dark:text-slate-300 truncate">
                          {loss.name}
                        </span>
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200 ml-2">
                          {loss.duration.toFixed(0)}分钟 ({loss.percentage.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${loss.percentage}%`,
                            backgroundColor: loss.color,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {top5Reasons.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
              Top 5 停机原因
            </h3>
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      排名
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      原因
                    </th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      次数
                    </th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      时长
                    </th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      占比
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {top5Reasons.map((reason, index) => (
                    <tr
                      key={index}
                      className="border-b border-slate-200 dark:border-slate-700 last:border-b-0 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <span className={`
                          w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                          ${index === 0 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                            index === 1 ? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300' :
                            index === 2 ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                            'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}
                        `}>
                          {index + 1}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-800 dark:text-slate-200">
                        {reason.reason}
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-800 dark:text-slate-200 text-right">
                        {reason.count}
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-800 dark:text-slate-200 text-right">
                        {reason.duration.toFixed(0)}分钟
                      </td>
                      <td className="py-3 px-4 text-sm font-medium text-right">
                        <span className={reason.percentage >= 20 ? 'text-red-600 dark:text-red-400' : 'text-slate-600 dark:text-slate-400'}>
                          {reason.percentage.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {equipmentRanking && equipmentRanking.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
              设备 OEE 排名
            </h3>
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      排名
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      设备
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
                  </tr>
                </thead>
                <tbody>
                  {equipmentRanking.map((equip) => (
                    <tr
                      key={equip.equipmentId}
                      className="border-b border-slate-200 dark:border-slate-700 last:border-b-0 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <span className={`
                          w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                          ${equip.rank === 1 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                            equip.rank === 2 ? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300' :
                            equip.rank === 3 ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                            'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}
                        `}>
                          {equip.rank}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm font-medium text-slate-800 dark:text-slate-200">
                        {equip.equipmentName}
                      </td>
                      <td className={`py-3 px-4 text-sm font-medium text-right ${getMetricColor(equip.oee)}`}>
                        {equip.oee.toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-700 dark:text-slate-300 text-right">
                        {equip.availability.toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-700 dark:text-slate-300 text-right">
                        {equip.performance.toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-700 dark:text-slate-300 text-right">
                        {equip.quality.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
