import { useEffect, useRef, useMemo, useState } from 'react';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DataZoomComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { Loader2, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/hooks/useTheme';
import { useChartResize } from '@/modules/visualization/hooks/useChartResize';
import { createIndustrialTheme, industrialColors } from '@/modules/visualization/themes/industrialTheme';
import type { ShiftOeeData } from '../types';
import type { BarSeriesOption } from 'echarts/charts';
import type { ComposeOption } from 'echarts/core';

echarts.use([
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DataZoomComponent,
  BarChart,
  CanvasRenderer,
]);

type ECOption = ComposeOption<BarSeriesOption>;

type MetricType = 'oee' | 'availability' | 'performance' | 'quality' | 'all';

interface ShiftBarChartProps {
  data: ShiftOeeData[];
  loading?: boolean;
  className?: string;
}

const metricConfig: Record<Exclude<MetricType, 'all'>, { name: string; key: keyof ShiftOeeData }> = {
  oee: { name: 'OEE', key: 'oee' },
  availability: { name: '可用率', key: 'availability' },
  performance: { name: '表现性', key: 'performance' },
  quality: { name: '质量率', key: 'quality' },
};

const shiftColors = [
  industrialColors.primary,
  industrialColors.success,
  industrialColors.warning,
];

export function ShiftBarChart({
  data,
  loading = false,
  className = '',
}: ShiftBarChartProps) {
  const chartRef = useRef<echarts.ECharts | null>(null);
  const { ref, dimensions } = useChartResize<HTMLDivElement>();
  const { isDark } = useTheme();
  const theme = useMemo(() => createIndustrialTheme(isDark), [isDark]);
  const [selectedMetric, setSelectedMetric] = useState<MetricType>('all');

  const option = useMemo<ECOption>(() => {
    const shiftNames = data.map((d) => d.shiftName);

    if (selectedMetric !== 'all') {
      const config = metricConfig[selectedMetric];
      const values = data.map((d) => ((d[config.key] as number) * 100).toFixed(1));

      return {
        backgroundColor: 'transparent',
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
          extraCssText:
            'box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); border-radius: 8px;',
          formatter: (params: unknown) => {
            const p = params as Array<{
              seriesName: string;
              color: string;
              value: string;
            }>;
            let html = `<div style="font-weight: 600; margin-bottom: 8px;">${p[0]?.seriesName || ''}</div>`;
            p.forEach((item) => {
              html += `<div style="display: flex; align-items: center; gap: 8px; margin: 4px 0;">
                <span style="width: 10px; height: 10px; border-radius: 50%; background: ${item.color};"></span>
                <span style="color: ${theme.textColorSecondary};">${config.name}:</span>
                <span style="font-weight: 600;">${item.value}%</span>
              </div>`;
            });
            return html;
          },
        },
        grid: {
          left: 48,
          right: 24,
          top: 32,
          bottom: 32,
        },
        xAxis: {
          type: 'category' as const,
          data: shiftNames,
          axisLine: {
            lineStyle: {
              color: theme.borderColor,
            },
          },
          axisLabel: {
            color: theme.textColorSecondary,
            fontSize: 12,
          },
          axisTick: {
            show: false,
          },
        },
        yAxis: {
          type: 'value' as const,
          max: 100,
          axisLine: {
            show: false,
          },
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
            name: config.name,
            type: 'bar' as const,
            data: values,
            itemStyle: {
              borderRadius: [6, 6, 0, 0],
            },
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowColor: 'rgba(0, 0, 0, 0.2)',
              },
            },
            barWidth: '40%',
          },
        ],
        color: shiftColors,
      };
    }

    const series: BarSeriesOption[] = Object.entries(metricConfig).map(([key, config], index) => ({
      name: config.name,
      type: 'bar' as const,
      data: data.map((d) => ((d[config.key] as number) * 100).toFixed(1)),
      itemStyle: {
        borderRadius: [4, 4, 0, 0],
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 8,
          shadowColor: 'rgba(0, 0, 0, 0.2)',
        },
      },
      barGap: '10%',
    }));

    return {
      backgroundColor: 'transparent',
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
        extraCssText:
          'box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); border-radius: 8px;',
        axisPointer: {
          type: 'shadow' as const,
        },
        formatter: (params: unknown) => {
          const p = params as Array<{
            seriesName: string;
            color: string;
            value: string;
            axisValue: string;
          }>;
          if (!p || p.length === 0) return '';
          let html = `<div style="font-weight: 600; margin-bottom: 8px;">${p[0].axisValue}</div>`;
          p.forEach((item) => {
            html += `<div style="display: flex; align-items: center; gap: 8px; margin: 4px 0;">
              <span style="width: 10px; height: 10px; border-radius: 50%; background: ${item.color};"></span>
              <span style="color: ${theme.textColorSecondary};">${item.seriesName}:</span>
              <span style="font-weight: 600;">${item.value}%</span>
            </div>`;
          });
          return html;
        },
      },
      legend: {
        show: true,
        top: 0,
        right: 0,
        textStyle: {
          color: theme.textColorSecondary,
          fontSize: 12,
        },
        itemWidth: 16,
        itemHeight: 8,
        itemGap: 16,
      },
      grid: {
        left: 48,
        right: 24,
        top: 48,
        bottom: 32,
      },
      xAxis: {
        type: 'category' as const,
        data: shiftNames,
        axisLine: {
          lineStyle: {
            color: theme.borderColor,
          },
        },
        axisLabel: {
          color: theme.textColorSecondary,
          fontSize: 12,
        },
        axisTick: {
          show: false,
        },
      },
      yAxis: {
        type: 'value' as const,
        max: 100,
        axisLine: {
          show: false,
        },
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
      series,
      color: [
        industrialColors.primary,
        industrialColors.success,
        industrialColors.warning,
        industrialColors.info,
      ],
    };
  }, [data, selectedMetric, theme]);

  useEffect(() => {
    if (!ref.current) return;

    if (!chartRef.current) {
      chartRef.current = echarts.init(ref.current);
    }

    chartRef.current.setOption(option, true);

    if (loading) {
      chartRef.current.showLoading('default', {
        maskColor: 'rgba(0, 0, 0, 0.1)',
        text: '',
      });
    } else {
      chartRef.current.hideLoading();
    }

    return () => {
      if (chartRef.current) {
        chartRef.current.dispose();
        chartRef.current = null;
      }
    };
  }, [option, loading, ref]);

  useEffect(() => {
    if (chartRef.current && dimensions.width > 0 && dimensions.height > 0) {
      chartRef.current.resize();
    }
  }, [dimensions]);

  const handleMetricChange = (metric: MetricType) => {
    setSelectedMetric(metric);
  };

  if (loading) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center py-16 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700',
          className
        )}
      >
        <Loader2 className="h-10 w-10 text-blue-600 animate-spin mb-4" />
        <p className="text-slate-600 dark:text-slate-400">加载中...</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6',
        className
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="text-blue-600" size={24} />
            班次 OEE 对比
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            分组柱状图对比三个班次的 OEE 三率指标
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['all', 'oee', 'availability', 'performance', 'quality'] as MetricType[]).map(
            (metric) => (
              <button
                key={metric}
                type="button"
                onClick={() => handleMetricChange(metric)}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                  selectedMetric === metric
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                )}
              >
                {metric === 'all' ? '全部' : metricConfig[metric].name}
              </button>
            )
          )}
        </div>
      </div>

      {data.length > 0 ? (
        <div
          ref={ref}
          className="w-full"
          style={{ height: '400px', minHeight: '300px' }}
        />
      ) : (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="text-5xl mb-4">📊</div>
          <p className="text-slate-600 dark:text-slate-400">暂无对比数据</p>
        </div>
      )}
    </div>
  );
}
