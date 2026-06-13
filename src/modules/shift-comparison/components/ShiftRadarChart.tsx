import { useMemo } from 'react';
import { Loader2, Radar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RadarCompareChart } from '@/modules/visualization/charts/RadarCompareChart';
import type { RadarData } from '@/modules/visualization/types';
import type { ShiftOeeData } from '../types';
import { shiftTimeMap } from '../types';

interface ShiftRadarChartProps {
  data: ShiftOeeData[];
  loading?: boolean;
  className?: string;
  onShiftClick?: (shift: ShiftOeeData) => void;
}

export function ShiftRadarChart({
  data,
  loading = false,
  className = '',
  onShiftClick,
}: ShiftRadarChartProps) {
  const radarData = useMemo((): RadarData[] => {
    const maxOutput = Math.max(...data.map((d) => d.output), 1);

    return data.map((shift) => ({
      shift: shift.shiftName,
      oee: shift.oee * 100,
      availability: shift.availability * 100,
      performance: shift.performance * 100,
      quality: shift.quality * 100,
      output: (shift.output / maxOutput) * 100,
    }));
  }, [data]);

  if (loading) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center py-16 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700',
          className
        )}
      >
        <Loader2 className="h-10 w-10 text-blue-600 animate-spin mb-4" />
        <p className="text-slate-600 dark:text-slate-400">加载中...</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6',
        className
      )}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Radar className="text-blue-600" size={24} />
            班次综合对比
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            五维度雷达图对比三个班次的综合表现
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {data.map((shift) => (
          <div
            key={shift.shift}
            className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 hover:shadow-md transition-all cursor-pointer"
            onClick={() => onShiftClick?.(shift)}
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  {shift.shiftName}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {shiftTimeMap[shift.shift]}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {(shift.oee * 100).toFixed(1)}%
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">综合 OEE</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">产量</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {shift.output.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">良品率</span>
                <span className="font-medium text-green-600 dark:text-green-400">
                  {(shift.quality * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {radarData.length > 0 ? (
        <RadarCompareChart
          data={radarData}
          height={400}
          onItemClick={(item) => {
            const shift = data.find((d) => d.shiftName === item.shift);
            if (shift) {
              onShiftClick?.(shift);
            }
          }}
        />
      ) : (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="text-5xl mb-4">📊</div>
          <p className="text-slate-600 dark:text-slate-400">暂无对比数据</p>
        </div>
      )}

      <div className="mt-4 flex items-center justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500" />
          <span className="text-slate-600 dark:text-slate-300">早班</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-slate-600 dark:text-slate-300">中班</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-orange-500" />
          <span className="text-slate-600 dark:text-slate-300">夜班</span>
        </div>
      </div>
    </div>
  );
}
