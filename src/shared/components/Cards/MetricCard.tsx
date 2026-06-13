import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  trend?: number;
  trendLabel?: string;
  target?: number;
  progress?: number;
  gradientFrom?: string;
  gradientTo?: string;
  icon?: React.ReactNode;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  trend,
  trendLabel,
  target,
  progress,
  gradientFrom = 'from-industrial-600',
  gradientTo = 'to-industrial-800',
  icon,
  className,
}) => {
  const getTrendIcon = () => {
    if (trend === undefined) return null;
    if (trend > 0) return <TrendingUp size={14} className="text-emerald-500" />;
    if (trend < 0) return <TrendingDown size={14} className="text-red-500" />;
    return <Minus size={14} className="text-slate-400" />;
  };

  const getTrendColor = () => {
    if (trend === undefined) return '';
    if (trend > 0) return 'text-emerald-600';
    if (trend < 0) return 'text-red-600';
    return 'text-slate-500';
  };

  const getProgressColor = () => {
    if (progress === undefined) return 'bg-industrial-500';
    if (progress >= 90) return 'bg-emerald-500';
    if (progress >= 70) return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <div className={cn('metric-card', className)}>
      <div
        className={cn(
          'absolute top-0 right-0 w-32 h-32 opacity-10 bg-gradient-to-br',
          gradientFrom,
          gradientTo
        )}
        style={{ borderRadius: '0 0 0 100%' }}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-3xl font-bold text-slate-900 font-mono-numeric">
                {value}
              </span>
              {unit && <span className="text-sm text-slate-500">{unit}</span>}
            </div>
          </div>
          {icon && (
            <div
              className={cn(
                'p-3 rounded-xl bg-gradient-to-br text-white shadow-lg',
                gradientFrom,
                gradientTo
              )}
            >
              {icon}
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between">
          {trend !== undefined && (
            <div className="flex items-center gap-1.5">
              {getTrendIcon()}
              <span className={cn('text-sm font-medium', getTrendColor())}>
                {trend > 0 ? '+' : ''}
                {trend.toFixed(1)}%
              </span>
              {trendLabel && (
                <span className="text-xs text-slate-400">{trendLabel}</span>
              )}
            </div>
          )}

          {target !== undefined && (
            <div className="text-right">
              <p className="text-xs text-slate-400">目标</p>
              <p className="text-sm font-semibold text-slate-700 font-mono-numeric">
                {target}
                {unit}
              </p>
            </div>
          )}
        </div>

        {progress !== undefined && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-slate-500">完成度</span>
              <span className="text-xs font-medium text-slate-700 font-mono-numeric">
                {progress.toFixed(1)}%
              </span>
            </div>
            <div className="progress-bar">
              <div
                className={cn('progress-bar-fill', getProgressColor())}
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
