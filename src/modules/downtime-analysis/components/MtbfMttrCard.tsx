import { useEffect, useRef, useMemo } from 'react';
import * as echarts from 'echarts';
import { TrendingUp, TrendingDown, Minus, Target, Clock, Cpu } from 'lucide-react';
import type { ReliabilityMetrics } from '../types';
import { cn } from '@/lib/utils';

interface MtbfMttrCardProps {
  metrics: ReliabilityMetrics | null;
  targetMTBF?: number;
  targetMTTR?: number;
  previousMetrics?: ReliabilityMetrics | null;
  className?: string;
}

export function MtbfMttrCard({
  metrics,
  targetMTBF = 100,
  targetMTTR = 30,
  previousMetrics,
  className,
}: MtbfMttrCardProps) {
  const mtbfChartRef = useRef<HTMLDivElement>(null);
  const mttrChartRef = useRef<HTMLDivElement>(null);
  const mtbfChartInstanceRef = useRef<echarts.ECharts | null>(null);
  const mttrChartInstanceRef = useRef<echarts.ECharts | null>(null);

  const mtbfOption = useMemo(() => {
    const value = metrics?.mtbf || 0;
    const max = Math.max(targetMTBF * 1.5, value * 1.2, 50);
    const percentage = Math.min((value / targetMTBF) * 100, 100);

    let color: string;
    if (percentage >= 100) color = '#10B981';
    else if (percentage >= 70) color = '#F59E0B';
    else color = '#EF4444';

    return {
      series: [
        {
          type: 'gauge',
          startAngle: 200,
          endAngle: -20,
          min: 0,
          max,
          splitNumber: 4,
          radius: '90%',
          center: ['50%', '60%'],
          itemStyle: {
            color,
          },
          progress: {
            show: true,
            width: 12,
            roundCap: true,
          },
          pointer: {
            show: false,
          },
          axisLine: {
            lineStyle: {
              width: 12,
              color: [[1, '#E5E7EB']],
            },
          },
          axisTick: {
            show: false,
          },
          splitLine: {
            show: false,
          },
          axisLabel: {
            show: false,
          },
          anchor: {
            show: false,
          },
          detail: {
            valueAnimation: true,
            width: '60%',
            lineHeight: 40,
            borderRadius: 8,
            offsetCenter: [0, '0%'],
            fontSize: 28,
            fontWeight: 'bold',
            formatter: `{value|${value.toFixed(1)}}`,
            rich: {
              value: {
                color,
              },
            },
          },
          data: [
            {
              value,
            },
          ],
        },
        {
          type: 'gauge',
          startAngle: 200,
          endAngle: -20,
          min: 0,
          max,
          splitNumber: 4,
          radius: '90%',
          center: ['50%', '60%'],
          itemStyle: {
            color: 'transparent',
          },
          pointer: {
            show: false,
          },
          axisLine: {
            show: false,
          },
          axisTick: {
            show: false,
          },
          splitLine: {
            show: false,
          },
          axisLabel: {
            show: false,
          },
          detail: {
            show: false,
          },
          markLine: {
            silent: true,
            symbol: 'none',
            lineStyle: {
              color: '#9CA3AF',
              type: 'dashed',
              width: 2,
            },
            data: [
              {
                yAxis: 85,
                xAxis: 'center',
                lineStyle: {
                  color: '#9CA3AF',
                },
              },
            ],
          },
        },
      ],
    };
  }, [metrics, targetMTBF]);

  const mttrOption = useMemo(() => {
    const value = metrics?.mttr || 0;
    const max = Math.max(targetMTTR * 2, value * 1.2, 30);
    const percentage = value > 0 ? (targetMTTR / value) * 100 : 100;

    let color: string;
    if (value <= targetMTTR) color = '#10B981';
    else if (percentage >= 70) color = '#F59E0B';
    else color = '#EF4444';

    return {
      series: [
        {
          type: 'gauge',
          startAngle: 200,
          endAngle: -20,
          min: 0,
          max,
          splitNumber: 4,
          radius: '90%',
          center: ['50%', '60%'],
          itemStyle: {
            color,
          },
          progress: {
            show: true,
            width: 12,
            roundCap: true,
          },
          pointer: {
            show: false,
          },
          axisLine: {
            lineStyle: {
              width: 12,
              color: [[1, '#E5E7EB']],
            },
          },
          axisTick: {
            show: false,
          },
          splitLine: {
            show: false,
          },
          axisLabel: {
            show: false,
          },
          anchor: {
            show: false,
          },
          detail: {
            valueAnimation: true,
            width: '60%',
            lineHeight: 40,
            borderRadius: 8,
            offsetCenter: [0, '0%'],
            fontSize: 28,
            fontWeight: 'bold',
            formatter: `{value|${value.toFixed(1)}}`,
            rich: {
              value: {
                color,
              },
            },
          },
          data: [
            {
              value,
            },
          ],
        },
      ],
    };
  }, [metrics, targetMTTR]);

  useEffect(() => {
    if (!mtbfChartRef.current) return;
    if (!mtbfChartInstanceRef.current) {
      mtbfChartInstanceRef.current = echarts.init(mtbfChartRef.current);
    }
    mtbfChartInstanceRef.current.setOption(mtbfOption, true);

    const handleResize = () => mtbfChartInstanceRef.current?.resize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mtbfOption]);

  useEffect(() => {
    if (!mttrChartRef.current) return;
    if (!mttrChartInstanceRef.current) {
      mttrChartInstanceRef.current = echarts.init(mttrChartRef.current);
    }
    mttrChartInstanceRef.current.setOption(mttrOption, true);

    const handleResize = () => mttrChartInstanceRef.current?.resize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mttrOption]);

  const mtbfTrend = useMemo(() => {
    if (!metrics || !previousMetrics?.mtbf) return 'stable';
    return metrics.mtbf > previousMetrics.mtbf ? 'up' : metrics.mtbf < previousMetrics.mtbf ? 'down' : 'stable';
  }, [metrics, previousMetrics]);

  const mttrTrend = useMemo(() => {
    if (!metrics || !previousMetrics?.mttr) return 'stable';
    return metrics.mttr < previousMetrics.mttr ? 'up' : metrics.mttr > previousMetrics.mttr ? 'down' : 'stable';
  }, [metrics, previousMetrics]);

  const mtbfChange = useMemo(() => {
    if (!metrics || !previousMetrics?.mtbf) return 0;
    return ((metrics.mtbf - previousMetrics.mtbf) / previousMetrics.mtbf) * 100;
  }, [metrics, previousMetrics]);

  const mttrChange = useMemo(() => {
    if (!metrics || !previousMetrics?.mttr) return 0;
    return ((metrics.mttr - previousMetrics.mttr) / previousMetrics.mttr) * 100;
  }, [metrics, previousMetrics]);

  const TrendIcon = ({ trend }: { trend: 'up' | 'down' | 'stable' }) => {
    if (trend === 'up') return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (trend === 'down') return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-gray-500" />;
  };

  return (
    <div className={cn('grid grid-cols-1 md:grid-cols-2 gap-4', className)}>
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <Cpu className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-600">平均故障间隔</h3>
              <p className="text-xs text-gray-400">MTBF (小时)</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-sm">
            <TrendIcon trend={mtbfTrend} />
            <span
              className={cn(
                'font-medium',
                mtbfTrend === 'up' && 'text-green-600',
                mtbfTrend === 'down' && 'text-red-600',
                mtbfTrend === 'stable' && 'text-gray-500'
              )}
            >
              {mtbfChange >= 0 ? '+' : ''}
              {mtbfChange.toFixed(1)}%
            </span>
          </div>
        </div>

        <div ref={mtbfChartRef} className="w-full h-48" />

        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-gray-500">
              <Target className="w-4 h-4" />
              <span>目标值</span>
            </div>
            <span className="font-medium text-gray-700">{targetMTBF} 小时</span>
          </div>
          <div className="flex items-center justify-between text-sm mt-2">
            <div className="flex items-center gap-1 text-gray-500">
              <Clock className="w-4 h-4" />
              <span>故障次数</span>
            </div>
            <span className="font-medium text-gray-700">{metrics?.failureCount || 0} 次</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center">
              <Clock className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-600">平均修复时间</h3>
              <p className="text-xs text-gray-400">MTTR (分钟)</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-sm">
            <TrendIcon trend={mttrTrend} />
            <span
              className={cn(
                'font-medium',
                mttrTrend === 'up' && 'text-green-600',
                mttrTrend === 'down' && 'text-red-600',
                mttrTrend === 'stable' && 'text-gray-500'
              )}
            >
              {mttrChange >= 0 ? '+' : ''}
              {mttrChange.toFixed(1)}%
            </span>
          </div>
        </div>

        <div ref={mttrChartRef} className="w-full h-48" />

        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-gray-500">
              <Target className="w-4 h-4" />
              <span>目标值</span>
            </div>
            <span className="font-medium text-gray-700">≤ {targetMTTR} 分钟</span>
          </div>
          <div className="flex items-center justify-between text-sm mt-2">
            <div className="flex items-center gap-1 text-gray-500">
              <Cpu className="w-4 h-4" />
              <span>可用率</span>
            </div>
            <span className="font-medium text-gray-700">
              {metrics ? ((metrics.availability || 0) * 100).toFixed(1) : '0'}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
