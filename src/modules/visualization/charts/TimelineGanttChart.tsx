import { useEffect, useRef, useMemo } from 'react';
import * as echarts from 'echarts/core';
import { BarChart, CustomChart } from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DataZoomComponent,
  MarkPointComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { useTheme } from '@/hooks/useTheme';
import { useChartResize } from '../hooks/useChartResize';
import { createIndustrialTheme, industrialColors, statusColors } from '../themes/industrialTheme';
import type { TimelineEvent } from '../types';
import type { BarSeriesOption, CustomSeriesOption } from 'echarts/charts';
import type { ComposeOption } from 'echarts/core';

echarts.use([
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DataZoomComponent,
  MarkPointComponent,
  BarChart,
  CustomChart,
  CanvasRenderer,
]);

type ECOption = ComposeOption<BarSeriesOption | CustomSeriesOption>;

interface TimelineGanttChartProps {
  data: TimelineEvent[];
  height?: number | string;
  className?: string;
  loading?: boolean;
  showLegend?: boolean;
  startTime?: number;
  endTime?: number;
  onItemClick?: (params: TimelineEvent) => void;
}

const typeColors: Record<string, string> = {
  running: statusColors.running,
  standby: statusColors.standby,
  maintenance: statusColors.maintenance,
  downtime: statusColors.downtime,
  changeover: industrialColors.info,
};

const typeLabels: Record<string, string> = {
  running: '运行',
  standby: '待机',
  maintenance: '维护',
  downtime: '停机',
  changeover: '换型',
};

export function TimelineGanttChart({
  data,
  height = 400,
  className = '',
  loading = false,
  showLegend = true,
  startTime,
  endTime,
  onItemClick,
}: TimelineGanttChartProps) {
  const chartRef = useRef<echarts.ECharts | null>(null);
  const { ref, dimensions } = useChartResize<HTMLDivElement>();
  const { isDark } = useTheme();
  const theme = useMemo(() => createIndustrialTheme(isDark), [isDark]);

  const processedData = useMemo(() => {
    const equipmentSet = new Set<string>();
    data.forEach((item) => equipmentSet.add(item.equipment));
    const equipmentList = Array.from(equipmentSet);

    const minTime = startTime ?? Math.min(...data.map((d) => d.startTime));
    const maxTime = endTime ?? Math.max(...data.map((d) => d.endTime));

    const timeRange = maxTime - minTime;
    const pixelsPerHour = 100;

    const ganttData = data.map((event) => {
      const yIndex = equipmentList.indexOf(event.equipment);
      const startX = ((event.startTime - minTime) / timeRange) * 100;
      const duration = event.endTime - event.startTime;
      const width = (duration / timeRange) * 100;

      return {
        ...event,
        yIndex,
        startX,
        width,
        duration,
      };
    });

    return {
      equipmentList,
      minTime,
      maxTime,
      timeRange,
      pixelsPerHour,
      ganttData,
    };
  }, [data, startTime, endTime]);

  const timeLabels = useMemo(() => {
    const labels: string[] = [];
    const step = processedData.timeRange / 12;
    for (let t = processedData.minTime; t <= processedData.maxTime; t += step) {
      const date = new Date(t);
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      labels.push(`${hours}:${minutes}`);
    }
    return labels;
  }, [processedData]);

  const option = useMemo<ECOption>(() => {
    const { equipmentList, minTime, maxTime, ganttData } = processedData;

    const customSeries: CustomSeriesOption = {
      type: 'custom',
      renderItem: (params, api) => {
        const d = ganttData[params.dataIndex as number];
        if (!d) {
          return {
            type: 'rect' as const,
            shape: { x: 0, y: 0, width: 0, height: 0 },
            style: { fill: 'transparent' },
          };
        }

        const categoryIndex = api.value(1) as number;
        const start = api.coord([api.value(0), categoryIndex]);
        const end = api.coord([api.value(2), categoryIndex]);
        const height = api.size([0, 1])[1] * 0.7;
        const width = end[0] - start[0];
        const coordSys = params.coordSys as unknown as {
          x: number;
          y: number;
          width: number;
          height: number;
        } | null;

        return {
          type: 'rect' as const,
          shape: echarts.graphic.clipRectByRect(
            {
              x: start[0],
              y: start[1] - height / 2,
              width: Math.max(width, 2),
              height: height,
            },
            {
              x: coordSys?.x ?? 0,
              y: coordSys?.y ?? 0,
              width: coordSys?.width ?? 0,
              height: coordSys?.height ?? 0,
            }
          ),
          style: {
            fill: typeColors[d.type] || industrialColors.gray,
            stroke: isDark ? 'rgba(51, 65, 85, 0.5)' : 'rgba(226, 232, 240, 0.5)',
            lineWidth: 1,
            radius: 4,
          },
          emphasis: {
            style: {
              shadowBlur: 8,
              shadowColor: 'rgba(0, 0, 0, 0.3)',
              stroke: '#ffffff',
              lineWidth: 2,
            },
          },
        };
      },
      encode: {
        x: [0, 2],
        y: 1,
      },
      data: ganttData.map((d) => [d.startTime, d.yIndex, d.endTime, d]),
      markPoint: {
        symbol: 'pin',
        symbolSize: 32,
        data: ganttData
          .filter((d) => d.type === 'downtime' || d.type === 'changeover')
          .map((d, idx) => ({
            name: `event-${idx}`,
            coord: [d.startTime + (d.endTime - d.startTime) / 2, d.yIndex],
            value: typeLabels[d.type]?.charAt(0) || '!',
            itemStyle: {
              color: typeColors[d.type],
            },
            label: {
              color: '#ffffff',
              fontSize: 10,
              fontWeight: 600,
            },
          })),
      },
    };

    return {
      backgroundColor: 'transparent',
      color: Object.values(typeColors),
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
            data: [number, number, number, TimelineEvent];
            color: string;
          };
          if (!p.data) return '';
          const event = p.data[3];
          if (!event) return '';

          const startDate = new Date(event.startTime);
          const endDate = new Date(event.endTime);
          const formatTime = (d: Date) =>
            `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;

          const durationMinutes = Math.round((event.endTime - event.startTime) / (1000 * 60));
          const durationStr =
            durationMinutes >= 60
              ? `${Math.floor(durationMinutes / 60)}小时${durationMinutes % 60}分钟`
              : `${durationMinutes}分钟`;

          const html = `
            <div style="font-weight: 600; margin-bottom: 8px;">${event.equipment}</div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
              <span style="color: ${theme.textColorSecondary};">类型:</span>
              <span style="display: flex; align-items: center; gap: 4px;">
                <span style="width: 8px; height: 8px; border-radius: 50%; background: ${typeColors[event.type]};"></span>
                <span style="font-weight: 600; color: ${typeColors[event.type]};">${typeLabels[event.type] || event.type}</span>
              </span>
            </div>
            <div style="margin-bottom: 4px;">
              <span style="color: ${theme.textColorSecondary};">开始:</span>
              <span style="margin-left: 8px;">${formatTime(startDate)}</span>
            </div>
            <div style="margin-bottom: 4px;">
              <span style="color: ${theme.textColorSecondary};">结束:</span>
              <span style="margin-left: 8px;">${formatTime(endDate)}</span>
            </div>
            <div>
              <span style="color: ${theme.textColorSecondary};">持续:</span>
              <span style="font-weight: 600; margin-left: 8px;">${durationStr}</span>
            </div>
            ${event.description ? `
              <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid ${theme.borderColor};">
                <span style="color: ${theme.textColorSecondary};">说明:</span>
                <span style="margin-left: 8px;">${event.description}</span>
              </div>
            ` : ''}
          `;
          return html;
        },
      },
      legend: {
        show: showLegend,
        top: 0,
        right: 0,
        data: Object.keys(typeLabels).map((key) => ({
          name: typeLabels[key],
          itemStyle: {
            color: typeColors[key],
          },
        })),
        textStyle: {
          color: theme.textColorSecondary,
          fontSize: 12,
        },
        itemWidth: 12,
        itemHeight: 12,
        itemGap: 16,
      },
      grid: {
        left: 80,
        right: 24,
        top: showLegend ? 48 : 24,
        bottom: 60,
      },
      xAxis: {
        type: 'time' as const,
        min: minTime,
        max: maxTime,
        axisLine: {
          lineStyle: {
            color: theme.borderColor,
          },
        },
        axisLabel: {
          color: theme.textColorSecondary,
          fontSize: 11,
          formatter: (value: number) => {
            const date = new Date(value);
            return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
          },
        },
        axisTick: {
          show: false,
        },
        splitLine: {
          lineStyle: {
            color: theme.gridColor,
            type: 'dashed' as const,
          },
        },
      },
      yAxis: {
        type: 'category' as const,
        data: equipmentList,
        axisLine: {
          lineStyle: {
            color: theme.borderColor,
          },
        },
        axisLabel: {
          color: theme.textColorSecondary,
          fontSize: 11,
          formatter: (value: string) => {
            return value.length > 8 ? value.slice(0, 8) + '...' : value;
          },
        },
        axisTick: {
          show: false,
        },
        splitLine: {
          show: true,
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
          filterMode: 'none' as const,
          xAxisIndex: [0],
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
          xAxisIndex: [0],
        },
      ],
      series: [customSeries],
    };
  }, [processedData, theme, showLegend, isDark, timeLabels]);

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
        if (p.seriesType === 'custom') {
          const item = processedData.ganttData[p.dataIndex];
          if (item) {
            onItemClick(item);
          }
        }
      });
    }

    return () => {
      if (chartRef.current) {
        chartRef.current.off('click');
      }
    };
  }, [option, loading, onItemClick, processedData.ganttData, ref]);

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
