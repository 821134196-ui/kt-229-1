import { useEffect, useRef, useMemo } from 'react';
import * as echarts from 'echarts/core';
import { BarChart, LineChart } from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  MarkLineComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { useTheme } from '@/hooks/useTheme';
import { useChartResize } from '../hooks/useChartResize';
import { createIndustrialTheme, industrialColors } from '../themes/industrialTheme';
import type { ParetoData } from '../types';
import type { BarSeriesOption, LineSeriesOption } from 'echarts/charts';
import type { ComposeOption } from 'echarts/core';

echarts.use([
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  MarkLineComponent,
  BarChart,
  LineChart,
  CanvasRenderer,
]);

type ECOption = ComposeOption<BarSeriesOption | LineSeriesOption>;

interface ParetoBarChartProps {
  data: ParetoData[];
  height?: number | string;
  className?: string;
  loading?: boolean;
  showLegend?: boolean;
  show80Line?: boolean;
  onItemClick?: (params: ParetoData) => void;
}

export function ParetoBarChart({
  data,
  height = 400,
  className = '',
  loading = false,
  showLegend = true,
  show80Line = true,
  onItemClick,
}: ParetoBarChartProps) {
  const chartRef = useRef<echarts.ECharts | null>(null);
  const { ref, dimensions } = useChartResize<HTMLDivElement>();
  const { isDark } = useTheme();
  const theme = useMemo(() => createIndustrialTheme(isDark), [isDark]);

  const processedData = useMemo(() => {
    const sorted = [...data].sort((a, b) => b.value - a.value);
    const total = sorted.reduce((sum, item) => sum + item.value, 0);
    let cumulative = 0;
    return sorted.map((item) => {
      cumulative += item.value;
      return {
        ...item,
        percentage: total > 0 ? (item.value / total) * 100 : 0,
        cumulative: total > 0 ? (cumulative / total) * 100 : 0,
      };
    });
  }, [data]);

  const option = useMemo<ECOption>(() => {
    const categories = processedData.map((item) => item.category);
    const values = processedData.map((item) => item.value);
    const cumulativeValues = processedData.map((item) => item.cumulative);

    return {
      backgroundColor: 'transparent',
      color: [industrialColors.primary, industrialColors.success],
      tooltip: {
        trigger: 'axis' as const,
        axisPointer: {
          type: 'shadow' as const,
        },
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
            axisValue: string;
            seriesName: string;
            value: number;
            color: string;
            seriesType: string;
            dataIndex: number;
          }>;
          if (!p.length) return '';
          const dataIndex = p[0].dataIndex;
          const item = processedData[dataIndex];
          let html = `<div style="font-weight: 600; margin-bottom: 8px;">${p[0].axisValue}</div>`;
          p.forEach((param) => {
            const displayValue =
              param.seriesType === 'line'
                ? `${param.value.toFixed(1)}%`
                : param.value.toLocaleString();
            html += `<div style="display: flex; align-items: center; gap: 8px; margin: 4px 0;">
              <span style="width: 8px; height: 8px; border-radius: 50%; background: ${param.color};"></span>
              <span style="color: ${theme.textColorSecondary};">${param.seriesName}:</span>
              <span style="font-weight: 600;">${displayValue}</span>
            </div>`;
          });
          html += `<div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid ${theme.borderColor};">
            <span style="color: ${theme.textColorSecondary};">占比:</span>
            <span style="font-weight: 600; margin-left: 8px;">${item.percentage?.toFixed(1)}%</span>
          </div>`;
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
        left: 56,
        right: 56,
        top: showLegend ? 48 : 24,
        bottom: 56,
      },
      xAxis: [
        {
          type: 'category' as const,
          data: categories,
          axisPointer: {
            type: 'shadow' as const,
          },
          axisLine: {
            lineStyle: {
              color: theme.borderColor,
            },
          },
          axisLabel: {
            color: theme.textColorSecondary,
            fontSize: 11,
            interval: 0,
            rotate: 30,
          },
          axisTick: {
            show: false,
          },
        },
      ],
      yAxis: [
        {
          type: 'value' as const,
          name: '频次',
          nameTextStyle: {
            color: theme.textColorSecondary,
            fontSize: 11,
          },
          axisLabel: {
            color: theme.textColorSecondary,
            fontSize: 11,
            formatter: '{value}',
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
          name: '累计占比',
          nameTextStyle: {
            color: theme.textColorSecondary,
            fontSize: 11,
          },
          min: 0,
          max: 100,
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
          name: '故障频次',
          type: 'bar' as const,
          data: values,
          barWidth: '60%',
          itemStyle: {
            borderRadius: [4, 4, 0, 0],
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: industrialColors.primary },
              { offset: 1, color: `${industrialColors.primary}60` },
            ]),
          },
          emphasis: {
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: `${industrialColors.primary}dd` },
                { offset: 1, color: `${industrialColors.primary}80` },
              ]),
            },
          },
        },
        {
          name: '累计占比',
          type: 'line' as const,
          yAxisIndex: 1,
          data: cumulativeValues,
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: {
            width: 2,
            color: industrialColors.success,
          },
          itemStyle: {
            color: industrialColors.success,
            borderWidth: 2,
            borderColor: '#ffffff',
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: `${industrialColors.success}30` },
              { offset: 1, color: `${industrialColors.success}05` },
            ]),
          },
          markLine: show80Line
            ? {
                silent: true,
                symbol: 'none',
                lineStyle: {
                  color: industrialColors.warning,
                  type: 'dashed' as const,
                  width: 2,
                },
                label: {
                  formatter: '80%',
                  position: 'end',
                  color: industrialColors.warning,
                  fontSize: 11,
                },
                data: [
                  {
                    yAxis: 80,
                  },
                ],
              }
            : undefined,
        },
      ],
    };
  }, [processedData, theme, showLegend, show80Line]);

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
        const p = params as { dataIndex: number; seriesType: string };
        if (p.seriesType === 'bar' && processedData[p.dataIndex]) {
          onItemClick(processedData[p.dataIndex]);
        }
      });
    }

    return () => {
      if (chartRef.current) {
        chartRef.current.off('click');
      }
    };
  }, [option, loading, onItemClick, processedData, ref]);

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
