import { useMemo } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DrillDownCard } from './DrillDownCard';
import type { HierarchyNode, HierarchyLevel } from '../types';

interface HierarchyNavigatorProps {
  data: HierarchyNode[];
  level: HierarchyLevel;
  loading?: boolean;
  onDrillDown?: (level: HierarchyLevel, node: HierarchyNode) => void;
  className?: string;
}

const levelTitleMap: Record<HierarchyLevel, string> = {
  workshop: '车间列表',
  productionLine: '产线列表',
  equipment: '设备列表',
};

const levelDescriptionMap: Record<HierarchyLevel, string> = {
  workshop: '点击车间卡片查看产线详情',
  productionLine: '点击产线卡片查看设备详情',
  equipment: '点击设备卡片查看运行时间线',
};

export function HierarchyNavigator({
  data,
  level,
  loading = false,
  onDrillDown,
  className = '',
}: HierarchyNavigatorProps) {
  const gridCols = useMemo(() => {
    if (data.length <= 2) return 'grid-cols-1 md:grid-cols-2';
    if (data.length <= 4) return 'grid-cols-1 md:grid-cols-2';
    return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
  }, [data.length]);

  const handleCardClick = (node: HierarchyNode) => {
    onDrillDown?.(level, node);
  };

  const getTrend = (): 'up' | 'down' | 'stable' => {
    const rand = Math.random();
    if (rand < 0.4) return 'up';
    if (rand < 0.7) return 'stable';
    return 'down';
  };

  const getTrendValue = (): number => {
    return (Math.random() - 0.5) * 10;
  };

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
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {levelTitleMap[level]}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {levelDescriptionMap[level]}
          </p>
        </div>
        <div className="text-sm text-slate-500 dark:text-slate-400">
          共 <span className="font-semibold text-slate-900 dark:text-white">{data.length}</span>{' '}
          个{level === 'workshop' ? '车间' : level === 'productionLine' ? '产线' : '设备'}
        </div>
      </div>

      <div
        className={cn(
          'grid gap-5 transition-all duration-500',
          gridCols
        )}
      >
        {data.map((node, index) => (
          <div
            key={node.id}
            className="animate-fadeIn"
            style={{
              animationDelay: `${index * 50}ms`,
              animationFillMode: 'backwards',
            }}
          >
            <DrillDownCard
              node={node}
              level={level}
              onClick={handleCardClick}
              trend={getTrend()}
              trendValue={getTrendValue()}
            />
          </div>
        ))}
      </div>

      {data.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
          <div className="text-5xl mb-4">📊</div>
          <p className="text-slate-600 dark:text-slate-400">暂无数据</p>
        </div>
      )}
    </div>
  );
}
