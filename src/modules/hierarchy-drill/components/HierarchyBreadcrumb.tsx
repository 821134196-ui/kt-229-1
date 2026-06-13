import { ChevronRight, Home, Factory, Wrench, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { BreadcrumbItem, HierarchyLevel } from '../types';

interface HierarchyBreadcrumbProps {
  items: BreadcrumbItem[];
  onNavigate: (index: number) => void;
  className?: string;
}

const levelIconMap: Record<HierarchyLevel, typeof Home> = {
  workshop: Factory,
  productionLine: Wrench,
  equipment: Cpu,
};

const levelColorMap: Record<HierarchyLevel, string> = {
  workshop: 'text-blue-600 dark:text-blue-400',
  productionLine: 'text-green-600 dark:text-green-400',
  equipment: 'text-purple-600 dark:text-purple-400',
};

export function HierarchyBreadcrumb({
  items,
  onNavigate,
  className = '',
}: HierarchyBreadcrumbProps) {
  return (
    <nav
      className={cn(
        'flex items-center gap-1 px-4 py-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm',
        className
      )}
      aria-label="breadcrumb"
    >
      {items.map((item, index) => {
        const Icon = levelIconMap[item.level];
        const isLast = index === items.length - 1;
        const isClickable = !isLast;

        return (
          <div key={`${item.level}-${index}`} className="flex items-center">
            <button
              type="button"
              onClick={() => isClickable && onNavigate(index)}
              disabled={!isClickable}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-200',
                isClickable
                  ? 'hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer'
                  : 'cursor-default',
                isLast ? 'font-semibold' : 'font-medium'
              )}
            >
              <Icon
                size={18}
                className={cn(
                  'flex-shrink-0',
                  isLast ? levelColorMap[item.level] : 'text-slate-500 dark:text-slate-400'
                )}
              />
              <span
                className={cn(
                  'text-sm whitespace-nowrap',
                  isLast
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                )}
              >
                {item.label}
              </span>
            </button>
            {!isLast && (
              <ChevronRight
                size={16}
                className="text-slate-300 dark:text-slate-600 mx-1 flex-shrink-0"
              />
            )}
          </div>
        );
      })}
    </nav>
  );
}
