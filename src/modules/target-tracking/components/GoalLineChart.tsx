import { useMemo } from 'react';
import { OeeTrendChart } from '@/modules/visualization';
import type { OeeTrendData } from '@/modules/visualization/types';
import type { OeeTarget } from '../types';
import { industrialColors } from '@/modules/visualization/themes/industrialTheme';

interface GoalLineChartProps {
  data: OeeTrendData[];
  target: OeeTarget;
  height?: number | string;
  className?: string;
  loading?: boolean;
}

export function GoalLineChart({
  data,
  target,
  height = 400,
  className = '',
  loading = false,
}: GoalLineChartProps) {
  const markedData = useMemo(() => {
    return data.map((item) => {
      const oeeValue = typeof item.oee === 'number' && item.oee <= 1 ? item.oee * 100 : item.oee;
      const isAchieved = oeeValue >= target.targetValue;
      return {
        ...item,
        oee: oeeValue,
        availability:
          typeof item.availability === 'number' && item.availability <= 1
            ? item.availability * 100
            : item.availability,
        performance:
          typeof item.performance === 'number' && item.performance <= 1
            ? item.performance * 100
            : item.performance,
        quality:
          typeof item.quality === 'number' && item.quality <= 1
            ? item.quality * 100
            : item.quality,
        isAchieved,
      };
    });
  }, [data, target.targetValue]);

  const achievementStats = useMemo(() => {
    const achieved = markedData.filter((d) => d.isAchieved).length;
    const total = markedData.length;
    const rate = total > 0 ? (achieved / total) * 100 : 0;
    return { achieved, total, rate };
  }, [markedData]);

  return (
    <div className={`bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
            {target.name} - 目标追踪
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            目标值: {target.targetValue.toFixed(1)}% | 达标率: {achievementStats.rate.toFixed(1)}%
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: industrialColors.success }} />
            <span className="text-slate-600 dark:text-slate-300">
              达标: {achievementStats.achieved}次
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: industrialColors.danger }} />
            <span className="text-slate-600 dark:text-slate-300">
              未达标: {achievementStats.total - achievementStats.achieved}次
            </span>
          </div>
        </div>
      </div>

      <div className="relative">
        <div
          className="absolute top-0 bottom-0 left-0 right-0 pointer-events-none z-10"
          style={{
            background: `linear-gradient(to bottom, transparent 0%, transparent ${100 - target.targetValue}%, rgba(67, 160, 71, 0.05) ${100 - target.targetValue}%, rgba(67, 160, 71, 0.05) 100%)`,
          }}
        />
        <OeeTrendChart
          data={markedData}
          height={height}
          targetValue={target.targetValue}
          loading={loading}
          showLegend={true}
        />
      </div>

      <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
        <div className="text-center">
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {markedData.length > 0
              ? (Math.max(...markedData.map((d) => d.oee))).toFixed(1)
              : '0.0'}
            %
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">最高值</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {markedData.length > 0
              ? (markedData.reduce((sum, d) => sum + d.oee, 0) / markedData.length).toFixed(1)
              : '0.0'}
            %
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">平均值</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {markedData.length > 0
              ? (Math.min(...markedData.map((d) => d.oee))).toFixed(1)
              : '0.0'}
            %
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">最低值</p>
        </div>
      </div>
    </div>
  );
}
