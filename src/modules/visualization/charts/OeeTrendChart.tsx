import { useEffect, useRef, useMemo } from 'react';
import * as echarts from 'echarts/core';
import { LineChart } from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DataZoomComponent,
  MarkLineComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { useTheme } from '@/hooks/useTheme';
import { useChartResize } from '../hooks/useChartResize';
import { createIndustrialTheme, industrialColors } from '../themes/industrialTheme';
import type { OeeTrendData } from '../types';
import type { LineSeriesOption } from 'echarts/charts';
import type { ComposeOption } from 'echarts/core';

echarts.use([
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DataZoomComponent,
  MarkLineComponent,
  LineChart,
  CanvasRenderer,
]);

type ECOption = ComposeOption<LineSeriesOption>;

interface OeeTrendChartProps {
  data: OeeTrendData[];
  height?: number | string;
  className?: string;
  loading?: boolean;
  showLegend?: boolean;
  targetValue?: number;
  onItemClick?: (params: OeeTrendData) => void;
}

const metricConfig = [
  { key: 'oee', name: 'OEE', color: industrialColors.primary },
  { key: 'availability', name: '可用率', color: industrialColors.success },
  { key: 'performance', name: '表现性', color: industrialColors.cyan },
  { key: 'quality', name: '质量率', color: industrialColors.orange },
] as const;

export function OeeTrendChart({
  data,
  height = 400,
  className = '',
  loading = false,
  showLegend = true,
  targetValue = 85,
  onItemClick,
}: OeeTrendChartProps) {
  const chartRef = useRef<echarts.ECharts | null>(null);
  const { ref, dimensions } = useChartResize<HTMLDivElement>();
  const { isDark } = useTheme();
  const theme = useMemo(() => createIndustrialTheme(isDark), [isDark]);

  const option = useMemo<ECOption>(() => {
    const xAxisData = data.map((item) => item.timestamp);
    const series = metricConfig.map((config) => ({
      name: config.name,
      type: 'line' as const,
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      showSymbol: false,
      lineStyle: {
        width: 2,
        color: config.color,
      },
      itemStyle: {
        color: config.color,
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: `${config.color}40` },
          { offset: 1, color: `${config.color}05` },
        ]),
      },
      emphasis: {
        focus: 'series' as const,
        itemStyle: {
          borderWidth: 2,
          borderColor: '#ffffff',
        },
      },
      data: data.map((item) => item[config.key as keyof OeeTrendData] as number),
      markLine:
        config.key === 'oee'
          ? {
              silent: true,
              symbol: 'none',
              lineStyle: {
                color: industrialColors.danger,
                type: 'dashed' as const,
                width: 2,
              },
              label: {
                formatter: `目标: {c}%`,
                position: 'end' as const,
                color: industrialColors.danger,
                fontSize: 11,
              },
              data: [
                {
                  yAxis: targetValue,
                },
              ],
            }
          : undefined,
    }));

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
        extraCssText:
          'box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); border-radius: 8px;',
        axisPointer: {
          type: 'cross' as const,
          label: {
            backgroundColor: industrialColors.primary,
          },
        },
        formatter: (params: unknown) => {
          const p = params as Array<{
            axisValue: string;
            seriesName: string;
            value: number;
            color: string;
          }>;
          if (!p.length) return '';
          let html = `<div style="font-weight: 600; margin-bottom: 8px;">${p[0].axisValue}</div>`;
          p.forEach((item) => {
            html += `<div style="display: flex; align-items: center; gap: 8px; margin: 4px 0;">
              <span style="width: 8px; height: 8px; border-radius: 50%; background: ${item.color};"></span>
              <span style="color: ${theme.textColorSecondary};">${item.seriesName}:</span>
              <span style="font-weight: 600;">${item.value.toFixed(1)}%</span>
            </div>`;
          });
          return html;
        },
      },
      legend: {
        show: showLegend,
        top: 0,
        right: 0,
        textStyle: {
          color: theme.textColorSecondary,
          fontSize: 12,
        },
        itemWidth: 12,
        itemHeight: 12,
        itemGap: 20,
      },
      grid: {
        left: 48,
        right: 24,
        top: showLegend ? 48 : 24,
        bottom: 60,
      },
      xAxis: {
        type: 'category' as const,
        boundaryGap: false,
        data: xAxisData,
        axisLine: {
          lineStyle: {
            color: theme.borderColor,
          },
        },
        axisLabel: {
          color: theme.textColorSecondary,
          fontSize: 11,
          maxRotation: 0,
          formatter: (value: string) => {
            if (typeof value === 'string' && value.length > 10) {
              return value.slice(5, 16);
            }
            return value;
          },
        },
        axisTick: {
          show: false,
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
      dataZoom: [
        {
          type: 'inside' as const,
          start: 0,
          end: 100,
        },
        {
          type: 'slider' as const,
          start: 0,
          end: 100,
          height: 24,
          bottom: 4,
          borderColor: 'transparent',
          fillerColor: `${industrialColors.primary}20`,
          handleStyle: {
            color: industrialColors.primary,
            borderColor: '#ffffff',
          },
          textStyle: {
            color: 'transparent',
          },
        },
      ],
      series,
    };
  }, [data, theme, showLegend, targetValue]);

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

    if (onItemClick) {
      chartRef.current.on('click', (params: unknown) => {
        const p = params as { dataIndex: number };
        if (data[p.dataIndex]) {
          onItemClick(data[p.dataIndex]);
        }
      });
    }

    return () => {
      if (chartRef.current) {
        chartRef.current.off('click');
      }
    };
  }, [option, loading, onItemClick, data, ref]);

  useEffect(() => {
    if (chartRef.current && dimensions.width > 0 && dimensions.height > 0) {
      chartRef.current.resize();
    }
  }, [dimensions]);

  useEffect(() => {
    return () => {
      if (chartRef.current) {
        chartRef.current.dispose();
        chartRef.current = null;
      }
    };
  }, []);

  const containerStyle = useMemo(
    () => ({
      height: typeof height === 'number' ? `${height}px` : height,
      width: '100%',
      minHeight: '200px',
    }),
    [height]
  );

  return (
    <div
      ref={ref}
      className={`relative w-full ${className}`}
      style={containerStyle}
    />
  );
}
