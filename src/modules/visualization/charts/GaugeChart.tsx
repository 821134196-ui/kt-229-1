import { useEffect, useRef, useMemo } from 'react';
import * as echarts from 'echarts/core';
import { GaugeChart } from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  MarkLineComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { useTheme } from '@/hooks/useTheme';
import { useChartResize } from '../hooks/useChartResize';
import { createIndustrialTheme, gaugeColors, industrialColors } from '../themes/industrialTheme';
import type { GaugeData } from '../types';
import type { GaugeSeriesOption } from 'echarts/charts';
import type { ComposeOption } from 'echarts/core';

echarts.use([
  TitleComponent,
  TooltipComponent,
  MarkLineComponent,
  GaugeChart,
  CanvasRenderer,
]);

type ECOption = ComposeOption<GaugeSeriesOption>;

interface GaugeChartProps {
  data: GaugeData;
  height?: number | string;
  className?: string;
  loading?: boolean;
  min?: number;
  max?: number;
  onItemClick?: (params: GaugeData) => void;
}

export function GaugeChartComponent({
  data,
  height = 300,
  className = '',
  loading = false,
  min = 0,
  max = 100,
  onItemClick,
}: GaugeChartProps) {
  const chartRef = useRef<echarts.ECharts | null>(null);
  const { ref, dimensions } = useChartResize<HTMLDivElement>();
  const { isDark } = useTheme();
  const theme = useMemo(() => createIndustrialTheme(isDark), [isDark]);

  const option = useMemo<ECOption>(() => {
    const { value, title, target, unit = '%' } = data;

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item' as const,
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
        formatter: () => {
          let html = `<div style="font-weight: 600; margin-bottom: 8px;">${title || '指标'}</div>`;
          html += `<div style="display: flex; justify-content: space-between; gap: 16px; margin: 4px 0;">
            <span style="color: ${theme.textColorSecondary};">当前值:</span>
            <span style="font-weight: 600;">${value.toFixed(1)}${unit}</span>
          </div>`;
          if (target !== undefined) {
            html += `<div style="display: flex; justify-content: space-between; gap: 16px; margin: 4px 0;">
              <span style="color: ${theme.textColorSecondary};">目标值:</span>
              <span style="font-weight: 600;">${target}${unit}</span>
            </div>`;
            const diff = value - target;
            html += `<div style="display: flex; justify-content: space-between; gap: 16px; margin: 4px 0;">
              <span style="color: ${theme.textColorSecondary};">差值:</span>
              <span style="font-weight: 600; color: ${diff >= 0 ? industrialColors.success : industrialColors.danger};">
                ${diff >= 0 ? '+' : ''}${diff.toFixed(1)}${unit}
              </span>
            </div>`;
          }
          return html;
        },
      },
      series: [
        {
          type: 'gauge' as const,
          startAngle: 180,
          endAngle: 0,
          min: min,
          max: max,
          splitNumber: 10,
          itemStyle: {
            color: 'auto',
          },
          progress: {
            show: true,
            width: 24,
            itemStyle: {
              borderWidth: 0,
            },
          },
          pointer: {
            icon: 'path://M2090.36389,615.30999 L2016.36389,722.30999 L2090.36389,829.30999 L2238.36389,722.30999 Z',
            length: '65%',
            width: 10,
            offsetCenter: [0, '5%'],
            itemStyle: {
              color: theme.textColor,
            },
          },
          axisLine: {
            lineStyle: {
              width: 24,
              color: gaugeColors,
            },
            roundCap: true,
          },
          axisTick: {
            show: true,
            distance: -32,
            length: 6,
            lineStyle: {
              color: theme.borderColor,
              width: 1,
            },
          },
          splitLine: {
            show: true,
            distance: -36,
            length: 12,
            lineStyle: {
              color: theme.borderColor,
              width: 2,
            },
          },
          axisLabel: {
            show: true,
            distance: -48,
            color: theme.textColorSecondary,
            fontSize: 10,
            formatter: '{value}%',
          },
          anchor: {
            show: true,
            size: 16,
            itemStyle: {
              color: theme.textColor,
              borderWidth: 2,
              borderColor: '#ffffff',
            },
          },
          title: {
            show: true,
            offsetCenter: [0, '30%'],
            color: theme.textColorSecondary,
            fontSize: 12,
          },
          detail: {
            valueAnimation: true,
            fontSize: 28,
            fontWeight: 600,
            offsetCenter: [0, '0%'],
            color: theme.textColor,
            formatter: `{value}${unit}`,
          },
          markLine:
            target !== undefined
              ? {
                  silent: true,
                  symbol: 'none',
                  data: [
                    {
                      yAxis: target,
                    },
                  ],
                  lineStyle: {
                    color: industrialColors.warning,
                    type: 'dashed' as const,
                    width: 2,
                  },
                  label: {
                    show: true,
                    position: 'end',
                    formatter: `目标: ${target}${unit}`,
                    color: industrialColors.warning,
                    fontSize: 11,
                  },
                }
              : undefined,
          data: [
            {
              value: value,
              name: title || '',
            },
          ],
          animationDuration: 1500,
          animationEasingUpdate: 'elasticOut' as const,
        },
      ],
    };
  }, [data, theme, min, max]);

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
      chartRef.current.on('click', () => {
        onItemClick(data);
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
