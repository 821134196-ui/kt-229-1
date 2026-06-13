import { useState, useMemo, useEffect, useRef } from 'react';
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
import type { ImprovementRecord } from '../types';
import { TargetCalculator } from '../core/TargetCalculator';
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

interface ImprovementTrackerProps {
  records: ImprovementRecord[];
  onAddRecord: (record: Omit<ImprovementRecord, 'id'>) => void;
  className?: string;
}

interface NewRecordForm {
  description: string;
  beforeValue: string;
  afterValue: string;
  implementDate: string;
  owner: string;
  status: ImprovementRecord['status'];
}

export function ImprovementTracker({ records, onAddRecord, className = '' }: ImprovementTrackerProps) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<NewRecordForm>({
    description: '',
    beforeValue: '',
    afterValue: '',
    implementDate: new Date().toISOString().split('T')[0],
    owner: '',
    status: 'completed',
  });

  const { isDark } = useTheme();
  const theme = useMemo(() => createIndustrialTheme(isDark), [isDark]);

  const barChartRef = useRef<echarts.ECharts | null>(null);
  const lineChartRef = useRef<echarts.ECharts | null>(null);
  const { ref: barRef, dimensions: barDimensions } = useChartResize<HTMLDivElement>();
  const { ref: lineRef, dimensions: lineDimensions } = useChartResize<HTMLDivElement>();

  const sortedRecords = useMemo(() => {
    return [...records].sort(
      (a, b) => new Date(b.implementDate).getTime() - new Date(a.implementDate).getTime()
    );
  }, [records]);

  const improvementComparisons = useMemo(() => {
    return TargetCalculator.calculateAllImprovements(records);
  }, [records]);

  const improvementTrend = useMemo(() => {
    return TargetCalculator.getImprovementTrend(records);
  }, [records]);

  const barChartOption = useMemo<ECOption>(() => {
    const labels = improvementComparisons.map((c) => c.description.slice(0, 15));
    const beforeData = improvementComparisons.map((c) => c.beforeValue);
    const afterData = improvementComparisons.map((c) => c.afterValue);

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
          type: 'shadow' as const,
        },
      },
      legend: {
        data: ['改善前', '改善后'],
        top: 0,
        right: 0,
        textStyle: {
          color: theme.textColorSecondary,
          fontSize: 12,
        },
      },
      grid: {
        left: 48,
        right: 24,
        top: 40,
        bottom: 40,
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
        },
      },
      yAxis: {
        type: 'value' as const,
        min: 0,
        max: 100,
        axisLabel: {
          color: theme.textColorSecondary,
          fontSize: 11,
          formatter: '{value}%',
        },
        splitLine: {
          lineStyle: {
            color: theme.gridColor,
            type: 'dashed' as const,
          },
        },
      },
      series: [
        {
          name: '改善前',
          type: 'bar' as const,
          data: beforeData,
          itemStyle: {
            color: industrialColors.warning,
            borderRadius: [4, 4, 0, 0],
          },
          barWidth: '35%',
        },
        {
          name: '改善后',
          type: 'bar' as const,
          data: afterData,
          itemStyle: {
            color: industrialColors.success,
            borderRadius: [4, 4, 0, 0],
          },
          barWidth: '35%',
        },
      ],
    };
  }, [improvementComparisons, theme]);

  const lineChartOption = useMemo<ECOption>(() => {
    const dates = improvementTrend.map((t) =>
      new Date(t.date).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
    );
    const values = improvementTrend.map((t) => t.value);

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
        formatter: (params: unknown) => {
          const p = params as Array<{ axisValue: string; value: number }>;
          if (!p.length) return '';
          return `<div style="font-weight: 600;">${p[0].axisValue}</div>
                  <div>OEE: <strong>${p[0].value.toFixed(1)}%</strong></div>`;
        },
      },
      grid: {
        left: 48,
        right: 24,
        top: 24,
        bottom: 40,
      },
      xAxis: {
        type: 'category' as const,
        data: dates,
        boundaryGap: false,
        axisLine: {
          lineStyle: {
            color: theme.borderColor,
          },
        },
        axisLabel: {
          color: theme.textColorSecondary,
          fontSize: 11,
        },
      },
      yAxis: {
        type: 'value' as const,
        min: 0,
        max: 100,
        axisLabel: {
          color: theme.textColorSecondary,
          fontSize: 11,
          formatter: '{value}%',
        },
        splitLine: {
          lineStyle: {
            color: theme.gridColor,
            type: 'dashed' as const,
          },
        },
      },
      series: [
        {
          type: 'line' as const,
          data: values,
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: {
            width: 3,
            color: industrialColors.primary,
          },
          itemStyle: {
            color: industrialColors.primary,
            borderColor: '#ffffff',
            borderWidth: 2,
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: `${industrialColors.primary}40` },
              { offset: 1, color: `${industrialColors.primary}05` },
            ]),
          },
        },
      ],
    };
  }, [improvementTrend, theme]);

  useEffect(() => {
    if (!barRef.current) return;
    if (!barChartRef.current) {
      barChartRef.current = echarts.init(barRef.current);
    }
    barChartRef.current.setOption(barChartOption, true);
  }, [barChartOption, barRef]);

  useEffect(() => {
    if (barChartRef.current && barDimensions.width > 0) {
      barChartRef.current.resize();
    }
  }, [barDimensions]);

  useEffect(() => {
    if (!lineRef.current) return;
    if (!lineChartRef.current) {
      lineChartRef.current = echarts.init(lineRef.current);
    }
    lineChartRef.current.setOption(lineChartOption, true);
  }, [lineChartOption, lineRef]);

  useEffect(() => {
    if (lineChartRef.current && lineDimensions.width > 0) {
      lineChartRef.current.resize();
    }
  }, [lineDimensions]);

  useEffect(() => {
    return () => {
      barChartRef.current?.dispose();
      lineChartRef.current?.dispose();
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddRecord({
      description: formData.description,
      beforeValue: parseFloat(formData.beforeValue),
      afterValue: parseFloat(formData.afterValue),
      implementDate: new Date(formData.implementDate),
      owner: formData.owner,
      status: formData.status,
    });
    setFormData({
      description: '',
      beforeValue: '',
      afterValue: '',
      implementDate: new Date().toISOString().split('T')[0],
      owner: '',
      status: 'completed',
    });
    setShowForm(false);
  };

  const getStatusBadge = (status: ImprovementRecord['status']) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
      'in-progress': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      completed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      cancelled: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
    };
    const labels = {
      pending: '待开始',
      'in-progress': '进行中',
      completed: '已完成',
      cancelled: '已取消',
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const totalImprovement = useMemo(() => {
    if (improvementComparisons.length === 0) return 0;
    return improvementComparisons.reduce((sum, c) => sum + c.improvement, 0);
  }, [improvementComparisons]);

  return (
    <div className={`bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 ${className}`}>
      <div className="p-5 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              改善追踪
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              累计改善: <span className="text-green-600 font-medium">+{totalImprovement.toFixed(1)}%</span>
              {' | '}
              记录数: {records.length}
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {showForm ? '取消' : '+ 添加改善'}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="p-5 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
          <form onSubmit={handleSubmit} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                改善描述
              </label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="输入改善措施"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                改善前 (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.beforeValue}
                onChange={(e) => setFormData({ ...formData, beforeValue: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="75.0"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                改善后 (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.afterValue}
                onChange={(e) => setFormData({ ...formData, afterValue: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="85.0"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                实施日期
              </label>
              <input
                type="date"
                value={formData.implementDate}
                onChange={(e) => setFormData({ ...formData, implementDate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                责任人
              </label>
              <input
                type="text"
                value={formData.owner}
                onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="姓名"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                状态
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as ImprovementRecord['status'] })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="pending">待开始</option>
                <option value="in-progress">进行中</option>
                <option value="completed">已完成</option>
                <option value="cancelled">已取消</option>
              </select>
            </div>
            <div className="lg:col-span-6 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                保存改善记录
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 lg:divide-x divide-slate-200 dark:divide-slate-700">
        <div className="p-5">
          <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
            改善前后对比
          </h4>
          <div ref={barRef} className="w-full h-64" />
        </div>
        <div className="p-5">
          <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
            改善效果趋势
          </h4>
          <div ref={lineRef} className="w-full h-64" />
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-700 p-5">
        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
          改善时间线
        </h4>
        <div className="space-y-4">
          {sortedRecords.length === 0 ? (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400">
              暂无改善记录
            </div>
          ) : (
            sortedRecords.map((record, index) => {
              const comparison = TargetCalculator.calculateImprovementComparison(record);
              return (
                <div key={record.id} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-3 h-3 rounded-full bg-blue-600 flex-shrink-0" />
                    {index < sortedRecords.length - 1 && (
                      <div className="w-0.5 h-full bg-slate-200 dark:bg-slate-700 mt-1" />
                    )}
                  </div>
                  <div className="flex-1 pb-6">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-medium text-slate-800 dark:text-slate-100">
                          {record.description}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {new Date(record.implementDate).toLocaleDateString('zh-CN')}
                          {' · '}责任人: {record.owner}
                        </p>
                      </div>
                      {getStatusBadge(record.status)}
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        改善前: <span className="font-medium text-orange-600">{record.beforeValue.toFixed(1)}%</span>
                      </span>
                      <span className="text-slate-600 dark:text-slate-400">
                        改善后: <span className="font-medium text-green-600">{record.afterValue.toFixed(1)}%</span>
                      </span>
                      <span className={`font-medium ${comparison.improvement >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {comparison.improvement >= 0 ? '+' : ''}{comparison.improvement.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
