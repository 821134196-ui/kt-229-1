import { useEffect, useRef, useMemo } from 'react';
import * as echarts from 'echarts/core';
import { HeatmapChart } from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  VisualMapComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { useTheme } from '@/hooks/useTheme';
import { useChartResize } from '../hooks/useChartResize';
import { createIndustrialTheme, statusColors } from '../themes/industrialTheme';
import type { StatusMatrixData, EquipmentStatus } from '../types';
import type { HeatmapSeriesOption } from 'echarts/charts';
import type { ComposeOption } from 'echarts/core';

echarts.use([
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  VisualMapComponent,
  HeatmapChart,
  CanvasRenderer,
]);

type ECOption = ComposeOption<HeatmapSeriesOption>;

interface StatusMatrixChartProps {
  data: StatusMatrixData[];
  height?: number | string;
  className?: string;
  loading?: boolean;
  showLegend?: boolean;
  onItemClick?: (params: StatusMatrixData) => void;
}

const statusMap: Record<EquipmentStatus, { label: string; color: string; value: number }> = {
  running: { label: '运行', color: statusColors.running, value: 4 },
  standby: { label: '待机', color: statusColors.standby, value: 3 },
  maintenance: { label: '维护', color: statusColors.maintenance, value: 2 },
  downtime: { label: '停机', color: statusColors.downtime, value: 1 },
};

export function StatusMatrixChart({
  data,
  height = 400,
  className = '',
  loading = false,
  showLegend = true,
  onItemClick,
}: StatusMatrixChartProps) {
  const chartRef = useRef<echarts.ECharts | null>(null);
  const { ref, dimensions } = useChartResize<HTMLDivElement>();
  const { isDark } = useTheme();
  const theme = useMemo(() => createIndustrialTheme(isDark), [isDark]);

  const processedData = useMemo(() => {
    const equipmentSet = new Set<string>();
    const timeSet = new Set<string>();

    data.forEach((item) => {
      equipmentSet.add(item.equipment);
      timeSet.add(String(item.time));
    });

    const equipmentList = Array.from(equipmentSet);
    const timeList = Array.from(timeSet).sort();

    const dataMap = new Map<string, StatusMatrixData>();
    data.forEach((item) => {
      dataMap.set(`${item.equipment}-${item.time}`, item);
    });

    const heatmapData: Array<[number, number, number, StatusMatrixData]> = [];
    equipmentList.forEach((equipment, y) => {
      timeList.forEach((time, x) => {
        const item = dataMap.get(`${equipment}-${time}`);
        if (item) {
          heatmapData.push([x, y, statusMap[item.status].value, item]);
        } else {
          heatmapData.push([x, y, 0, { equipment, time, status: 'downtime' }]);
        }
      });
    });

    return {
      equipmentList,
      timeList,
      heatmapData,
    };
  }, [data]);

  const option = useMemo<ECOption>(() => {
    const { equipmentList, timeList, heatmapData } = processedData;

    return {
      backgroundColor: 'transparent',
      tooltip: {
        position: 'top' as const,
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
            value: [number, number, number, StatusMatrixData];
            color: string;
          };
          const item = p.value[3];
          const statusInfo = statusMap[item.status];
          const html = `
            <div style="font-weight: 600; margin-bottom: 8px;">${item.equipment}</div>
            <div style="margin-bottom: 4px;">
              <span style="color: ${theme.textColorSecondary};">时间:</span>
              <span style="margin-left: 8px;">${item.time}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
              <span style="color: ${theme.textColorSecondary};">状态:</span>
              <span style="display: flex; align-items: center; gap: 4px;">
                <span style="width: 8px; height: 8px; border-radius: 50%; background: ${statusInfo.color};"></span>
                <span style="font-weight: 600; color: ${statusInfo.color};">${statusInfo.label}</span>
              </span>
            </div>
            ${item.duration ? `
              <div>
                <span style="color: ${theme.textColorSecondary};">持续时间:</span>
                <span style="font-weight: 600; margin-left: 8px;">${item.duration}分钟</span>
              </div>
            ` : ''}
            ${item.detail ? `
              <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid ${theme.borderColor};">
                <span style="color: ${theme.textColorSecondary};">详情:</span>
                <span style="margin-left: 8px;">${item.detail}</span>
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
        data: Object.values(statusMap).map((s) => s.label),
        textStyle: {
          color: theme.textColorSecondary,
          fontSize: 12,
        },
        itemWidth: 12,
        itemHeight: 12,
        itemGap: 16,
        formatter: (name: string) => {
          return name;
        },
      },
      grid: {
        left: 80,
        right: 24,
        top: showLegend ? 48 : 24,
        bottom: 56,
      },
      xAxis: {
        type: 'category' as const,
        data: timeList,
        splitArea: {
          show: true,
        },
        axisLine: {
          lineStyle: {
            color: theme.borderColor,
          },
        },
        axisLabel: {
          color: theme.textColorSecondary,
          fontSize: 11,
          interval: Math.floor(timeList.length / 8),
          rotate: 0,
        },
        axisTick: {
          show: false,
        },
      },
      yAxis: {
        type: 'category' as const,
        data: equipmentList,
        splitArea: {
          show: true,
        },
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
      },
      visualMap: {
        show: false,
        min: 0,
        max: 4,
        calculable: false,
        orient: 'horizontal' as const,
        left: 'center',
        bottom: 0,
        inRange: {
          color: [
            'transparent',
            statusColors.downtime,
            statusColors.maintenance,
            statusColors.standby,
            statusColors.running,
          ],
        },
      },
      series: [
        {
          name: '设备状态',
          type: 'heatmap' as const,
          data: heatmapData.map((d) => [d[0], d[1], d[2]]),
          label: {
            show: false,
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 8,
              shadowColor: 'rgba(0, 0, 0, 0.3)',
              borderWidth: 2,
              borderColor: '#ffffff',
            },
          },
          itemStyle: {
            borderWidth: 1,
            borderColor: isDark ? 'rgba(51, 65, 85, 0.5)' : 'rgba(226, 232, 240, 0.5)',
          },
        },
      ],
    };
  }, [processedData, theme, showLegend, isDark]);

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
        if (p.seriesType === 'heatmap') {
          const item = processedData.heatmapData[p.dataIndex];
          if (item && item[3]) {
            onItemClick(item[3]);
          }
        }
      });
    }

    return () => {
      if (chartRef.current) {
        chartRef.current.off('click');
      }
    };
  }, [option, loading, onItemClick, processedData.heatmapData, ref]);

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
