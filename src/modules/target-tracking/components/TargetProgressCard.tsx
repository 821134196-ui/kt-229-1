import { useMemo } from 'react';
import type { OeeTarget, TargetProgress } from '../types';
import { TargetCalculator } from '../core/TargetCalculator';
import { industrialColors } from '@/modules/visualization/themes/industrialTheme';

interface TargetProgressCardProps {
  target: OeeTarget;
  progress?: TargetProgress;
  className?: string;
  onClick?: () => void;
}

export function TargetProgressCard({
  target,
  progress,
  className = '',
  onClick,
}: TargetProgressCardProps) {
  const currentValue = progress?.currentValue ?? target.currentValue;
  const targetValue = progress?.targetValue ?? target.targetValue;
  const progressValue = progress?.progress ?? TargetCalculator.calculateAchievementRate(currentValue, targetValue);
  const trend = progress?.trend ?? 'stable';

  const statusColor = useMemo(() => {
    const color = TargetCalculator.getProgressColor(progressValue);
    const colorMap = {
      green: {
        bg: 'bg-green-50 dark:bg-green-900/20',
        text: 'text-green-600 dark:text-green-400',
        border: 'border-green-200 dark:border-green-800',
        bar: industrialColors.success,
      },
      yellow: {
        bg: 'bg-yellow-50 dark:bg-yellow-900/20',
        text: 'text-yellow-600 dark:text-yellow-400',
        border: 'border-yellow-200 dark:border-yellow-800',
        bar: industrialColors.warning,
      },
      red: {
        bg: 'bg-red-50 dark:bg-red-900/20',
        text: 'text-red-600 dark:text-red-400',
        border: 'border-red-200 dark:border-red-800',
        bar: industrialColors.danger,
      },
    };
    return colorMap[color as keyof typeof colorMap];
  }, [progressValue]);

  const trendIcon = TargetCalculator.getTrendIcon(trend);
  const trendColor = trend === 'up' ? 'text-green-500' : trend === 'down' ? 'text-red-500' : 'text-gray-500';

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div
      className={`
        bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700
        p-5 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer
        ${statusColor.border} ${className}
      `}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">
            {target.name}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {formatDate(target.startDate)} - {formatDate(target.endDate)}
          </p>
        </div>
        <div className={`
          px-3 py-1 rounded-full text-xs font-medium ${statusColor.bg} ${statusColor.text}
        `}>
          {progressValue.toFixed(1)}%
        </div>
      </div>

      <div className="flex items-end justify-between mb-4">
        <div>
          <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">
            {currentValue.toFixed(1)}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            目标: {targetValue.toFixed(1)}%
          </p>
        </div>
        <div className={`text-3xl font-bold ${trendColor}`}>
          {trendIcon}
        </div>
      </div>

      <div className="relative h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
          style={{
            width: `${Math.min(100, progressValue)}%`,
            backgroundColor: statusColor.bar,
          }}
        />
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white/50"
          style={{ left: '100%' }}
        />
      </div>

      <div className="flex justify-between mt-2 text-xs">
        <span className="text-slate-500 dark:text-slate-400">
          差距: {Math.max(0, targetValue - currentValue).toFixed(1)}%
        </span>
        <span className={statusColor.text}>
          {progressValue >= 100 ? '已达成' : progressValue >= 80 ? '进行中' : '需关注'}
        </span>
      </div>
    </div>
  );
}
