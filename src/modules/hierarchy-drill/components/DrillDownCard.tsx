import { ChevronRight, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatOeeValue, formatStatus } from '@/shared/utils/formatters';
import type { HierarchyNode, HierarchyLevel } from '../types';

interface DrillDownCardProps {
  node: HierarchyNode;
  level: HierarchyLevel;
  onClick?: (node: HierarchyNode) => void;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: number;
}

const statusColorMap: Record<string, { border: string; bg: string }> = {
  running: { border: 'border-green-500', bg: 'bg-green-50' },
  stopped: { border: 'border-red-500', bg: 'bg-red-50' },
  idle: { border: 'border-yellow-500', bg: 'bg-yellow-50' },
  maintenance: { border: 'border-purple-500', bg: 'bg-purple-50' },
};

const levelIconMap: Record<HierarchyLevel, string> = {
  workshop: '🏭',
  productionLine: '🔧',
  equipment: '⚙️',
};

export function DrillDownCard({
  node,
  level,
  onClick,
  trend = 'stable',
  trendValue,
}: DrillDownCardProps) {
  const { metrics, status, code } = node;
  const statusColors = status ? statusColorMap[status] : null;
  const statusInfo = status ? formatStatus(status) : null;
  const oeeDisplay = metrics ? formatOeeValue(metrics.oee) : null;

  const handleClick = () => {
    onClick?.(node);
  };

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor =
    trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-500';

  return (
    <div
      className={cn(
        'group relative rounded-xl border bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer',
        'dark:bg-slate-800 dark:border-slate-700',
        statusColors?.border || 'border-slate-200 dark:border-slate-600'
      )}
      onClick={handleClick}
    >
      {statusColors && (
        <div
          className={cn(
            'absolute left-0 top-0 h-1 w-full rounded-t-xl',
            statusColors.border.replace('border-', 'bg-')
          )}
        />
      )}

      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{levelIconMap[level]}</span>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white text-lg">
              {node.name}
            </h3>
            {code && (
              <span className="text-sm text-slate-500 dark:text-slate-400">
                {code}
              </span>
            )}
          </div>
        </div>
        <ChevronRight
          className="text-slate-400 transition-transform duration-300 group-hover:translate-x-1"
          size={20}
        />
      </div>

      {statusInfo && (
        <div className="mb-4">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium',
              statusInfo.colorClass
            )}
          >
            <span className={cn('h-2 w-2 rounded-full', statusInfo.dotColor)} />
            {statusInfo.display}
          </span>
        </div>
      )}

      {metrics && (
        <div className="space-y-3">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                综合效率 OEE
              </p>
              <p
                className={cn(
                  'text-3xl font-bold',
                  oeeDisplay?.colorClass || 'text-slate-900 dark:text-white'
                )}
              >
                {oeeDisplay?.display || '--%'}
              </p>
            </div>
            {trendValue !== undefined && (
              <div className={cn('flex items-center gap-1', trendColor)}>
                <TrendIcon size={16} />
                <span className="text-sm font-medium">
                  {trendValue > 0 ? '+' : ''}
                  {trendValue.toFixed(1)}%
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-700">
            <div className="text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">可用率</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {(metrics.availability * 100).toFixed(1)}%
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">表现性</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {(metrics.performance * 100).toFixed(1)}%
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">质量率</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {(metrics.quality * 100).toFixed(1)}%
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-700/50 p-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">产量</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {metrics.output.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-700/50 p-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">停机时长</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {Math.floor(metrics.downtime / 60)}h {metrics.downtime % 60}m
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 flex items-center justify-center text-sm text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <span>点击查看详情</span>
        <ChevronRight size={16} />
      </div>
    </div>
  );
}
