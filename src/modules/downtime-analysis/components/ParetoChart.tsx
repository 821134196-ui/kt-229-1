import { useEffect, useRef, useMemo } from 'react';
import * as echarts from 'echarts';
import type { ParetoItem } from '../types';
import { cn } from '@/lib/utils';

interface ParetoChartProps {
  data: ParetoItem[];
  className?: string;
  onItemClick?: (item: ParetoItem) => void;
  show80Line?: boolean;
  height?: number;
}

export function ParetoChart({
  data,
  className,
  onItemClick,
  show80Line = true,
  height = 400,
}: ParetoChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstanceRef = useRef<echarts.ECharts | null>(null);

  const option = useMemo(() => {
    const reasonNames = data.map((item) => item.reasonName);
    const durations = data.map((item) => item.duration);
    const cumulativePercentages = data.map((item) => item.cumulativePercentage * 100);

    const markLineData = show80Line
      ? [
          {
            yAxis: 80,
            name: '80%',
            lineStyle: {
              color: '#EF4444',
              type: 'dashed',
              width: 2,
            },
            label: {
              formatter: '80%',
              position: 'insideEndTop',
              color: '#EF4444',
              fontWeight: 'bold',
            },
          },
        ]
      : [];

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
        },
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#E5E7EB',
        borderWidth: 1,
        textStyle: {
          color: '#1F2937',
          fontSize: 12,
        },
        formatter: (params: unknown) => {
          const items = params as Array<{
            seriesName: string;
            name: string;
            value: number;
            marker: string;
            dataIndex: number;
          }>;
          if (!items || items.length === 0) return '';

          const index = items[0].dataIndex;
          const item = data[index];
          if (!item) return '';

          return `
            <div style="padding: 8px; min-width: 200px;">
              <div style="font-weight: 600; margin-bottom: 8px; color: #1F2937;">
                ${item.reasonName}
              </div>
              <div style="margin-bottom: 4px;">
                <span style="color: #6B7280;">停机时长：</span>
                <span style="font-weight: 600; color: #3B82F6;">${item.duration.toFixed(1)} 分钟</span>
              </div>
              <div style="margin-bottom: 4px;">
                <span style="color: #6B7280;">故障次数：</span>
                <span style="font-weight: 600; color: #1F2937;">${item.count} 次</span>
              </div>
              <div style="margin-bottom: 4px;">
                <span style="color: #6B7280;">占比：</span>
                <span style="font-weight: 600; color: #10B981;">${(item.percentage * 100).toFixed(1)}%</span>
              </div>
              <div>
                <span style="color: #6B7280;">累计占比：</span>
                <span style="font-weight: 600; color: #F59E0B;">${(item.cumulativePercentage * 100).toFixed(1)}%</span>
              </div>
            </div>
          `;
        },
      },
      legend: {
        data: ['停机时长', '累计占比'],
        top: 10,
        right: 20,
        textStyle: {
          color: '#4B5563',
          fontSize: 12,
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '15%',
        containLabel: true,
      },
      xAxis: [
        {
          type: 'category',
          data: reasonNames,
          axisLabel: {
            color: '#6B7280',
            fontSize: 11,
            rotate: 30,
            interval: 0,
            formatter: (value: string) => {
              return value.length > 6 ? value.slice(0, 6) + '...' : value;
            },
          },
          axisLine: {
            lineStyle: {
              color: '#E5E7EB',
            },
          },
          axisTick: {
            alignWithLabel: true,
          },
        },
      ],
      yAxis: [
        {
          type: 'value',
          name: '时长(分钟)',
          position: 'left',
          nameTextStyle: {
            color: '#6B7280',
            fontSize: 12,
            padding: [0, 0, 0, 20],
          },
          axisLabel: {
            color: '#6B7280',
            fontSize: 11,
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: '#3B82F6',
            },
          },
          splitLine: {
            lineStyle: {
              color: '#F3F4F6',
              type: 'dashed',
            },
          },
        },
        {
          type: 'value',
          name: '累计占比',
          position: 'right',
          max: 100,
          nameTextStyle: {
            color: '#6B7280',
            fontSize: 12,
            padding: [0, 20, 0, 0],
          },
          axisLabel: {
            color: '#6B7280',
            fontSize: 11,
            formatter: '{value}%',
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: '#F59E0B',
            },
          },
          splitLine: {
            show: false,
          },
        },
      ],
      series: [
        {
          name: '停机时长',
          type: 'bar',
          yAxisIndex: 0,
          data: durations,
          barWidth: '50%',
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#60A5FA' },
              { offset: 1, color: '#3B82F6' },
            ]),
            borderRadius: [4, 4, 0, 0],
          },
          emphasis: {
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#93C5FD' },
                { offset: 1, color: '#2563EB' },
              ]),
            },
          },
        },
        {
          name: '累计占比',
          type: 'line',
          yAxisIndex: 1,
          data: cumulativePercentages,
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: {
            color: '#F59E0B',
            width: 3,
          },
          itemStyle: {
            color: '#F59E0B',
            borderColor: '#fff',
            borderWidth: 2,
          },
          markLine: {
            silent: true,
            symbol: 'none',
            data: markLineData,
          },
        },
      ],
    };
  }, [data, show80Line]);

  useEffect(() => {
    if (!chartRef.current) return;

    if (!chartInstanceRef.current) {
      chartInstanceRef.current = echarts.init(chartRef.current);
    }

    const chart = chartInstanceRef.current;
    chart.setOption(option, true);

    const handleClick = (params: { dataIndex?: number; seriesType?: string }) => {
      if (params.seriesType === 'bar' && params.dataIndex !== undefined && onItemClick) {
        const item = data[params.dataIndex];
        if (item) {
          onItemClick(item);
        }
      }
    };

    chart.on('click', handleClick);

    const handleResize = () => {
      chart.resize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      chart.off('click', handleClick);
      window.removeEventListener('resize', handleResize);
    };
  }, [option, data, onItemClick]);

  return (
    <div
      ref={chartRef}
      className={cn('w-full bg-white rounded-lg border border-gray-200 shadow-sm', className)}
      style={{ height }}
    />
  );
}
