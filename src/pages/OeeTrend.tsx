import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  Clock,
  Factory,
  AlertTriangle,
} from 'lucide-react';
import { useOeeCalculation } from '@/modules/oee-engine';
import { OeeTrendChart } from '@/modules/visualization';
import {
  DateRangeFilter,
  EquipmentSelector,
  ShiftFilter,
} from '@/shared/components/Filters';

import { SkeletonCard } from '@/shared/components/Loading';
import { formatPercentage, formatNumber } from '@/shared/utils/numberUtils';
import { getShiftName } from '@/shared/utils/dateUtils';
import { cn } from '@/lib/utils';
import type { TimePeriod } from '@/shared/types/oee';
import type { Shift } from '@/shared/types/production';
import type { OeeTrendData } from '@/modules/visualization';

const OeeTrend: React.FC = () => {
  const [error, setError] = useState<Error | null>(null);
  const [dateRange, setDateRange] = useState<{ start: Date; end: Date } | undefined>();
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const [selectedShift, setSelectedShift] = useState<Shift | undefined>();

  const period: TimePeriod | undefined = dateRange
    ? { ...dateRange, granularity: 'day' }
    : undefined;

  const { overallOee, trends, loading } = useOeeCalculation({
    equipmentIds: selectedEquipment.length > 0 ? selectedEquipment : undefined,
    period,
    shift: selectedShift,
  });

  const chartData: OeeTrendData[] = useMemo(() => {
    return trends.map((point) => ({
      timestamp: point.timestamp,
      oee: point.oee * 100,
      availability: point.availability * 100,
      performance: point.performance * 100,
      quality: point.quality * 100,
    }));
  }, [trends]);

  const comparisonCards = useMemo(() => {
    if (trends.length < 2) {
      return [
        {
          title: '日环比',
          value: '-',
          trend: 0,
          description: '数据不足',
          gradientFrom: 'from-slate-500',
          gradientTo: 'to-slate-700',
        },
        {
          title: '周环比',
          value: '-',
          trend: 0,
          description: '数据不足',
          gradientFrom: 'from-slate-500',
          gradientTo: 'to-slate-700',
        },
      ];
    }

    const current = trends[trends.length - 1];
    const previous = trends[trends.length - 2];
    const dailyTrend = ((current.oee - previous.oee) / previous.oee) * 100;

    const weeklyTrend = trends.length >= 7
      ? ((current.oee - trends[trends.length - 7].oee) / trends[trends.length - 7].oee) * 100
      : 0;

    return [
      {
        title: '日环比',
        value: formatPercentage(current.oee),
        trend: dailyTrend,
        description: `较昨日 ${dailyTrend >= 0 ? '+' : ''}${dailyTrend.toFixed(2)}%`,
        gradientFrom: dailyTrend >= 0 ? 'from-emerald-600' : 'from-red-600',
        gradientTo: dailyTrend >= 0 ? 'to-emerald-800' : 'to-red-800',
      },
      {
        title: '周环比',
        value: formatPercentage(current.oee),
        trend: weeklyTrend,
        description: `较上周 ${weeklyTrend >= 0 ? '+' : ''}${weeklyTrend.toFixed(2)}%`,
        gradientFrom: weeklyTrend >= 0 ? 'from-blue-600' : 'from-orange-600',
        gradientTo: weeklyTrend >= 0 ? 'to-blue-800' : 'to-orange-800',
      },
    ];
  }, [trends]);

  const threeRateData = useMemo(() => {
    if (!overallOee) return [];
    return [
      {
        name: '可用率',
        value: overallOee.availability * 100,
        color: '#10B981',
        target: 90,
      },
      {
        name: '表现性',
        value: overallOee.performance * 100,
        color: '#F59E0B',
        target: 95,
      },
      {
        name: '质量率',
        value: overallOee.quality * 100,
        color: '#3B82F6',
        target: 98,
      },
    ];
  }, [overallOee]);

  if (error) {
    return (
      <div className="p-6 text-center">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600 font-medium">{error.message}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-bold text-slate-900 border-l-4 border-industrial-600 pl-4 py-1">
          OEE 趋势分析
        </h1>

        <div className="metric-card">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Calendar className="w-4 h-4" />
              <span>时间范围:</span>
            </div>
            <DateRangeFilter
              value={dateRange}
              onChange={(range) => {
                try {
                  setDateRange(range);
                } catch (e) {
                  setError(e instanceof Error ? e : new Error('设置日期范围失败'));
                }
              }}
            />

            <div className="w-px h-8 bg-slate-200 mx-2" />

            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Factory className="w-4 h-4" />
              <span>设备:</span>
            </div>
            <EquipmentSelector
              value={selectedEquipment}
              onChange={(ids) => {
                try {
                  setSelectedEquipment(ids);
                } catch (e) {
                  setError(e instanceof Error ? e : new Error('选择设备失败'));
                }
              }}
            />

            <div className="w-px h-8 bg-slate-200 mx-2" />

            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Clock className="w-4 h-4" />
              <span>班次:</span>
            </div>
            <ShiftFilter
              value={selectedShift}
              onChange={(shift) => {
                try {
                  setSelectedShift(shift);
                } catch (e) {
                  setError(e instanceof Error ? e : new Error('选择班次失败'));
                }
              }}
            />

            {selectedShift && (
              <span className="text-sm text-slate-500">
                当前: {getShiftName(selectedShift)}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {loading ? (
            <SkeletonCard count={2} />
          ) : (
            comparisonCards.map((card, index) => (
              <div
                key={index}
                className={cn(
                  'metric-card bg-gradient-to-br text-white p-5',
                  card.gradientFrom,
                  card.gradientTo
                )}
              >
                <div className="text-sm font-medium opacity-90">{card.title}</div>
                <div className="text-2xl font-bold mt-1">{card.value}</div>
                <div className="flex items-center gap-1.5 mt-2 text-sm opacity-90">
                  {card.trend >= 0 ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  {card.description}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="metric-card">
          <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3">
            OEE 多指标趋势
          </h2>
          {loading ? (
            <div className="h-96 bg-slate-100 rounded animate-pulse" />
          ) : (
            <OeeTrendChart
              data={chartData}
              height={384}
              showLegend={true}
              targetValue={85}
              loading={loading}
            />
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="metric-card">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3">
              三率分解
            </h2>
            {loading ? (
              <div className="h-64 bg-slate-100 rounded animate-pulse" />
            ) : (
              <div className="space-y-6">
                {threeRateData.map((item) => (
                  <div key={item.name} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-700">{item.name}</span>
                      <div className="flex items-center gap-3">
                        <span
                          className="text-2xl font-bold"
                          style={{ color: item.color }}
                        >
                          {formatNumber(item.value, 1)}%
                        </span>
                        <span className="text-sm text-slate-500">
                          目标: {item.target}%
                        </span>
                      </div>
                    </div>
                    <div className="relative h-4 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(item.value, 100)}%`,
                          backgroundColor: item.color,
                        }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-slate-400"
                        style={{ left: `${item.target}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>0%</span>
                      <span className={cn(
                        item.value >= item.target ? 'text-emerald-600' : 'text-red-600'
                      )}>
                        {item.value >= item.target ? '达成目标' : `未达目标 ${(item.target - item.value).toFixed(1)}%`}
                      </span>
                      <span>100%</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="metric-card">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3">
              详细数据
            </h2>
            {loading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="h-12 bg-slate-100 rounded animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                        日期
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700">
                        OEE
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700">
                        可用率
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700">
                        表现性
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700">
                        质量率
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {trends.slice(-10).reverse().map((point, index) => (
                      <tr
                        key={index}
                        className="border-b border-slate-100 hover:bg-slate-50"
                      >
                        <td className="py-3 px-4 text-sm text-slate-600">
                          {new Date(point.timestamp).toLocaleDateString('zh-CN')}
                        </td>
                        <td className="py-3 px-4 text-right text-sm font-semibold text-industrial-600">
                          {formatPercentage(point.oee)}
                        </td>
                        <td className="py-3 px-4 text-right text-sm text-emerald-600">
                          {formatPercentage(point.availability)}
                        </td>
                        <td className="py-3 px-4 text-right text-sm text-amber-600">
                          {formatPercentage(point.performance)}
                        </td>
                        <td className="py-3 px-4 text-right text-sm text-blue-600">
                          {formatPercentage(point.quality)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {trends.length === 0 && (
                  <div className="text-center py-8 text-slate-500">
                    暂无数据
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OeeTrend;
