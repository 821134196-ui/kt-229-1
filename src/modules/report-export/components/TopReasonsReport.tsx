import { useMemo, useRef, useEffect } from 'react';
import * as echarts from 'echarts/core';
import { BarChart, LineChart } from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DataZoomComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { useTheme } from '@/hooks/useTheme';
import { useChartResize } from '@/modules/visualization/hooks/useChartResize';
import { createIndustrialTheme, industrialColors } from '@/modules/visualization/themes/industrialTheme';
import type { TopReasonItem, ExportFormat } from '../types';
import type { BarSeriesOption, LineSeriesOption } from 'echarts/charts';
import type { ComposeOption } from 'echarts/core';

echarts.use([
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DataZoomComponent,
  BarChart,
  LineChart,
  CanvasRenderer,
]);

type ECOption = ComposeOption<BarSeriesOption | LineSeriesOption>;

interface TopReasonsReportProps {
  reasons: TopReasonItem[];
  onExport: (format: ExportFormat) => void;
  isExporting: boolean;
  dateRange?: { start: Date; end: Date };
  className?: string;
}

export function TopReasonsReport({
  reasons,
  onExport,
  isExporting,
  dateRange,
  className = '',
}: TopReasonsReportProps) {
  const { isDark } = useTheme();
  const theme = useMemo(() => createIndustrialTheme(isDark), [isDark]);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const { ref, dimensions } = useChartResize<HTMLDivElement>();

  const top10Reasons = useMemo(() => reasons.slice(0, 10), [reasons]);

  const totalDuration = useMemo(() => {
    return top10Reasons.reduce((sum, r) => sum + r.duration, 0);
  }, [top10Reasons]);

  const paretoOption = useMemo<ECOption>(() => {
    const labels = top10Reasons.map((r) => r.reason.slice(0, 12));
    const durationData = top10Reasons.map((r) => r.duration);
    const cumulativeData = top10Reasons.map((r) => r.cumulative);

    return {
      backgroundColor: 'transparent',
      color: theme.color,
      tooltip: {
        trigger: 'axis' as const,
        backgroundColor: theme.cardBg,
        borderColor: theme.borderColor,
        borderWidth: 1,
        padding: [12, 16],
        textStyle: {
          color: theme.textColor,
          fontSize: 12,
        },
        axisPointer: {
          type: 'cross' as const,
        },
        formatter: (params: unknown) => {
          const p = params as Array<{
            axisValue: string;
            seriesName: string;
            value: number;
            color: string;
            dataIndex: number;
          }>;
          if (!p.length) return '';
          const reason = top10Reasons[p[0].dataIndex];
          return `<div style="font-weight: 600; margin-bottom: 8px;">${reason.reason}</div>
                  <div style="display: flex; align-items: center; gap: 8px; margin: 4px 0;">
                    <span style="width: 8px; height: 8px; border-radius: 50%; background: ${p[0].color};"></span>
                    <span style="color: ${theme.textColorSecondary};">影响时长:</span>
                    <span style="font-weight: 600;">${reason.duration.toFixed(0)}分钟</span>
                  </div>
                  <div style="display: flex; align-items: center; gap: 8px; margin: 4px 0;">
                    <span style="width: 8px; height: 8px; border-radius: 50%; background: ${p[1]?.color || industrialColors.cyan};"></span>
                    <span style="color: ${theme.textColorSecondary};">累计占比:</span>
                    <span style="font-weight: 600;">${reason.cumulative.toFixed(1)}%</span>
                  </div>
                  <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid ${theme.borderColor};">
                    <span style="color: ${theme.textColorSecondary};">发生次数:</span>
                    <span style="font-weight: 600;">${reason.count}次</span>
                  </div>`;
        },
      },
      legend: {
        data: ['影响时长', '累计占比'],
        top: 0,
        right: 0,
        textStyle: {
          color: theme.textColorSecondary,
          fontSize: 12,
        },
      },
      grid: {
        left: 48,
        right: 48,
        top: 40,
        bottom: 60,
      },
      xAxis: {
        type: 'category' as const,
        data: labels,
        axisLine: {
          lineStyle: {
            color: theme.borderColor,
          },
        },
        axisLabel: {
          color: theme.textColorSecondary,
          fontSize: 11,
          rotate: 30,
          interval: 0,
        },
      },
      yAxis: [
        {
          type: 'value' as const,
          name: '时长(分钟)',
          nameTextStyle: {
            color: theme.textColorSecondary,
            fontSize: 11,
          },
          axisLabel: {
            color: theme.textColorSecondary,
            fontSize: 11,
          },
          splitLine: {
            lineStyle: {
              color: theme.gridColor,
              type: 'dashed' as const,
            },
          },
        },
        {
          type: 'value' as const,
          name: '累计占比(%)',
          max: 100,
          nameTextStyle: {
            color: theme.textColorSecondary,
            fontSize: 11,
          },
          axisLabel: {
            color: theme.textColorSecondary,
            fontSize: 11,
            formatter: '{value}%',
          },
          splitLine: {
            show: false,
          },
        },
      ],
      series: [
        {
          name: '影响时长',
          type: 'bar' as const,
          data: durationData,
          itemStyle: {
            color: industrialColors.primary,
            borderRadius: [4, 4, 0, 0],
          },
          barWidth: '50%',
          yAxisIndex: 0,
        },
        {
          name: '累计占比',
          type: 'line' as const,
          data: cumulativeData,
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: {
            width: 2,
            color: industrialColors.cyan,
          },
          itemStyle: {
            color: industrialColors.cyan,
            borderColor: '#ffffff',
            borderWidth: 2,
          },
          yAxisIndex: 1,
        },
      ],
    };
  }, [top10Reasons, theme]);

  useEffect(() => {
    if (!ref.current) return;
    if (!chartRef.current) {
      chartRef.current = echarts.init(ref.current);
    }
    chartRef.current.setOption(paretoOption, true);
  }, [paretoOption, ref]);

  useEffect(() => {
    if (chartRef.current && dimensions.width > 0) {
      chartRef.current.resize();
    }
  }, [dimensions]);

  useEffect(() => {
    return () => {
      chartRef.current?.dispose();
    };
  }, []);

  const formatDateRange = () => {
    if (!dateRange) return '';
    const start = new Date(dateRange.start).toLocaleDateString('zh-CN');
    const end = new Date(dateRange.end).toLocaleDateString('zh-CN');
    return `${start} - ${end}`;
  };

  return (
    <div className={`bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden ${className}`}>
      <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">⚠️</span>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                Top 10 停机原因分析
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {formatDateRange() || '指定时间段'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
              总停机时长: {totalDuration.toFixed(0)} 分钟 | 原因数: {reasons.length}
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
        <div>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
            帕累托分析
          </h3>
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
            <div ref={ref} className="w-full h-80" />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            帕累托原则: 80%的问题由20%的原因导致。重点关注前几项原因可获得最大改善效果。
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
            详细分析
          </h3>
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    排名
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    停机原因
                  </th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    次数
                  </th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    影响时长
                  </th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    占比
                  </th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    累计占比
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    建议措施
                  </th>
                </tr>
              </thead>
              <tbody>
                {top10Reasons.map((reason, index) => (
                  <tr
                    key={index}
                    className={`border-b border-slate-200 dark:border-slate-700 last:border-b-0 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors
                      ${reason.cumulative <= 80 ? 'bg-red-50/50 dark:bg-red-900/10' : ''}
                    `}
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
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {reason.cumulative <= 80 && (
                          <span className="w-2 h-2 rounded-full bg-red-500" title="重点关注" />
                        )}
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                          {reason.reason}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-800 dark:text-slate-200 text-right">
                      {reason.count}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-800 dark:text-slate-200 text-right">
                      {reason.duration.toFixed(0)}分钟
                    </td>
                    <td className="py-3 px-4 text-sm font-medium text-right">
                      <span className={reason.percentage >= 15 ? 'text-red-600 dark:text-red-400' : 'text-slate-600 dark:text-slate-400'}>
                        {reason.percentage.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-16 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${reason.cumulative}%`,
                              backgroundColor: reason.cumulative <= 80 ? industrialColors.danger : industrialColors.cyan,
                            }}
                          />
                        </div>
                        <span className={`font-medium ${reason.cumulative <= 80 ? 'text-red-600 dark:text-red-400' : 'text-cyan-600 dark:text-cyan-400'}`}>
                          {reason.cumulative.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400 max-w-xs">
                      <span className="line-clamp-2">{reason.suggestion}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 border border-red-200 dark:border-red-800">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">🔴</span>
              <h4 className="text-sm font-semibold text-red-700 dark:text-red-300">
                重点关注
              </h4>
            </div>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">
              {top10Reasons.filter((r) => r.cumulative <= 80).length} 项
            </p>
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">
              贡献 80% 停机时间的主要原因
            </p>
          </div>
          <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4 border border-yellow-200 dark:border-yellow-800">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">⏱️</span>
              <h4 className="text-sm font-semibold text-yellow-700 dark:text-yellow-300">
                平均单次时长
              </h4>
            </div>
            <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {top10Reasons.length > 0
                ? (totalDuration / top10Reasons.reduce((sum, r) => sum + r.count, 0)).toFixed(0)
                : 0} 分钟
            </p>
            <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
              每次停机的平均影响时长
            </p>
          </div>
          <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">🎯</span>
              <h4 className="text-sm font-semibold text-green-700 dark:text-green-300">
                预期改善空间
              </h4>
            </div>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {top10Reasons.length > 0 ? top10Reasons[0].duration.toFixed(0) : 0} 分钟
            </p>
            <p className="text-xs text-green-600 dark:text-green-400 mt-1">
              解决 Top 1 原因可节省的时间
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
