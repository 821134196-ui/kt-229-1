import { useEffect, useRef, useMemo } from 'react';
import * as echarts from 'echarts/core';
import { RadarChart } from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  RadarComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { useTheme } from '@/hooks/useTheme';
import { useChartResize } from '../hooks/useChartResize';
import { createIndustrialTheme, industrialColors } from '../themes/industrialTheme';
import type { RadarData } from '../types';
import type { RadarSeriesOption } from 'echarts/charts';
import type { ComposeOption } from 'echarts/core';

echarts.use([
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  RadarComponent,
  RadarChart,
  CanvasRenderer,
]);

type ECOption = ComposeOption<RadarSeriesOption>;

interface RadarCompareChartProps {
  data: RadarData[];
  height?: number | string;
  className?: string;
  loading?: boolean;
  showLegend?: boolean;
  onItemClick?: (params: RadarData) => void;
}

const radarShiftColors = [
  industrialColors.primary,
  industrialColors.success,
  industrialColors.warning,
];

const indicatorConfig = [
  { key: 'oee', name: 'OEE', max: 100 },
  { key: 'availability', name: '可用率', max: 100 },
  { key: 'performance', name: '表现性', max: 100 },
  { key: 'quality', name: '质量率', max: 100 },
  { key: 'output', name: '产量', max: 100 },
];

export function RadarCompareChart({
  data,
  height = 400,
  className = '',
  loading = false,
  showLegend = true,
  onItemClick,
}: RadarCompareChartProps) {
  const chartRef = useRef<echarts.ECharts | null>(null);
  const { ref, dimensions } = useChartResize<HTMLDivElement>();
  const { isDark } = useTheme();
  const theme = useMemo(() => createIndustrialTheme(isDark), [isDark]);

  const option = useMemo<ECOption>(() => {
    const indicators = indicatorConfig.map((item) => ({
      name: item.name,
      max: item.max,
    }));

    const series = data.map((item, index) => ({
      name: item.shift,
      type: 'radar' as const,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: {
        width: 2,
        color: radarShiftColors[index % radarShiftColors.length],
      },
      itemStyle: {
        color: radarShiftColors[index % radarShiftColors.length],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
      areaStyle: {
        color: new echarts.graphic.RadialGradient(0.5, 0.5, 1, [
          {
            offset: 0,
            color: `${radarShiftColors[index % radarShiftColors.length]}80`,
          },
          {
            offset: 1,
            color: `${radarShiftColors[index % radarShiftColors.length]}10`,
          },
        ]),
      },
      emphasis: {
        focus: 'series' as const,
      },
      data: [
        [
          item.oee,
          item.availability,
          item.performance,
          item.quality,
          item.output,
        ],
      ],
    }));

    return {
      backgroundColor: 'transparent',
      color: radarShiftColors,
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
        formatter: (params: unknown) => {
          const p = params as {
            seriesName: string;
            color: string;
            value: number[];
          };
          let html = `<div style="display: flex; align-items: center; gap: 8px; font-weight: 600; margin-bottom: 8px;">
            <span style="width: 10px; height: 10px; border-radius: 50%; background: ${p.color};"></span>
            ${p.seriesName}
          </div>`;
          indicatorConfig.forEach((config, idx) => {
            html += `<div style="display: flex; justify-content: space-between; gap: 16px; margin: 4px 0;">
              <span style="color: ${theme.textColorSecondary};">${config.name}:</span>
              <span style="font-weight: 600;">${p.value[idx].toFixed(1)}%</span>
            </div>`;
          });
          return html;
        },
      },
      legend: {
        show: showLegend,
        top: 0,
        right: 0,
        orient: 'vertical' as const,
        textStyle: {
          color: theme.textColorSecondary,
          fontSize: 12,
        },
        itemWidth: 12,
        itemHeight: 12,
        itemGap: 12,
      },
      radar: {
        center: ['40%', '55%'],
        radius: '65%',
        indicator: indicators,
        shape: 'polygon' as const,
        splitNumber: 4,
        axisName: {
          color: theme.textColorSecondary,
          fontSize: 11,
        },
        splitLine: {
          lineStyle: {
            color: theme.borderColor,
            width: 1,
          },
        },
        splitArea: {
          show: true,
          areaStyle: {
            color: isDark
              ? ['rgba(51, 65, 85, 0.3)', 'rgba(51, 65, 85, 0.15)']
              : ['rgba(226, 232, 240, 0.3)', 'rgba(226, 232, 240, 0.15)'],
          },
        },
        axisLine: {
          lineStyle: {
            color: theme.borderColor,
          },
        },
      },
      series,
    };
  }, [data, theme, showLegend, isDark]);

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
        const p = params as { seriesName: string };
        const item = data.find((d) => d.shift === p.seriesName);
        if (item) {
          onItemClick(item);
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
