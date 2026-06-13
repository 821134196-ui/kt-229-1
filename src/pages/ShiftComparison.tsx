import React, { useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Users,
  Trophy,
  TrendingUp,
} from 'lucide-react';
import {
  useShiftComparison,
  ShiftRadarChart,
  ShiftBarChart,
  OperatorRanking,
} from '@/modules/shift-comparison';
import { ShiftFilter, DateRangeFilter } from '@/shared/components/Filters';
import { MetricCard } from '@/shared/components/Cards';
import { SkeletonCard } from '@/shared/components/Loading';
import { formatPercentage } from '@/shared/utils/numberUtils';
import { getShiftName } from '@/shared/utils/dateUtils';
import { cn } from '@/lib/utils';
import type { Shift } from '@/shared/types/production';
import type { TimePeriod } from '@/shared/types/oee';

const ShiftComparison: React.FC = () => {
  const [error, setError] = useState<Error | null>(null);
  const [selectedShift, setSelectedShift] = useState<Shift | undefined>();
  const [dateRange, setDateRange] = useState<{ start: Date; end: Date } | undefined>();

  const period: TimePeriod | undefined = dateRange
    ? { ...dateRange, granularity: 'day' }
    : undefined;

  const { shiftComparison, operatorRanking, loading } = useShiftComparison({
    period,
    shift: selectedShift,
  });

  const getShiftGradient = (shift: Shift) => {
    const gradients: Record<Shift, { from: string; to: string }> = {
      morning: { from: 'from-amber-500', to: 'to-orange-600' },
      afternoon: { from: 'from-blue-500', to: 'to-indigo-600' },
      night: { from: 'from-purple-500', to: 'to-violet-700' },
    };
    return gradients[shift];
  };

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
          班次对比分析
        </h1>

        <div className="metric-card">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Clock className="w-4 h-4" />
              <span>班次筛选:</span>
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

            <div className="w-px h-8 bg-slate-200 mx-2" />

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

            {selectedShift && (
              <span className="text-sm text-slate-500">
                当前: {getShiftName(selectedShift)}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {loading ? (
            <SkeletonCard count={3} />
          ) : (
            shiftComparison.map((shift) => {
              const gradient = getShiftGradient(shift.shift);
              return (
                <MetricCard
                  key={shift.shift}
                  title={`${shift.shiftName} OEE`}
                  value={formatPercentage(shift.oee)}
                  unit="%"
                  target={85}
                  progress={shift.oee * 100}
                  gradientFrom={gradient.from}
                  gradientTo={gradient.to}
                  icon={<TrendingUp size={24} />}
                />
              );
            })
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="metric-card">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3">
              班次五维雷达图
            </h2>
            {loading ? (
              <div className="h-80 bg-slate-100 rounded animate-pulse" />
            ) : (
              <ShiftRadarChart data={shiftComparison} />
            )}
          </div>

          <div className="metric-card">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3">
              三率对比柱状图
            </h2>
            {loading ? (
              <div className="h-80 bg-slate-100 rounded animate-pulse" />
            ) : (
              <ShiftBarChart data={shiftComparison} />
            )}
          </div>
        </div>

        <div className="metric-card">
          <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            操作员排名
          </h2>
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="h-14 bg-slate-100 rounded animate-pulse"
                />
              ))}
            </div>
          ) : (
            <OperatorRanking data={operatorRanking} />
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {shiftComparison.map((shift) => (
            <div key={shift.shift} className="metric-card">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center',
                    shift.shift === 'morning' && 'bg-amber-100 text-amber-600',
                    shift.shift === 'afternoon' && 'bg-blue-100 text-blue-600',
                    shift.shift === 'night' && 'bg-purple-100 text-purple-600'
                  )}
                >
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">{shift.shiftName}</h3>
                  <p className="text-sm text-slate-500">{shift.recordCount} 条记录</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">可用率</span>
                  <span className="text-sm font-semibold text-emerald-600">
                    {formatPercentage(shift.availability)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">表现性</span>
                  <span className="text-sm font-semibold text-amber-600">
                    {formatPercentage(shift.performance)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">质量率</span>
                  <span className="text-sm font-semibold text-blue-600">
                    {formatPercentage(shift.quality)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">产量</span>
                  <span className="text-sm font-semibold text-slate-800">
                    {shift.output.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">不良率</span>
                  <span className="text-sm font-semibold text-red-600">
                    {formatPercentage(shift.defectRate)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ShiftComparison;
