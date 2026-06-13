import React from 'react';
import { cn } from '@/lib/utils';

interface SkeletonCardProps {
  count?: number;
  className?: string;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  count = 1,
  className,
}) => {
  const renderSkeleton = (index: number) => (
    <div
      key={index}
      className={cn('metric-card', className)}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="relative z-10">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="h-4 w-24 bg-slate-200 rounded animate-pulse" />
            <div className="mt-3 flex items-baseline gap-1">
              <div className="h-9 w-24 bg-slate-200 rounded animate-pulse" />
              <div className="h-4 w-8 bg-slate-200 rounded animate-pulse" />
            </div>
          </div>
          <div className="w-12 h-12 bg-slate-200 rounded-xl animate-pulse" />
        </div>

        <div className="mt-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-slate-200 rounded animate-pulse" />
            <div className="h-4 w-16 bg-slate-200 rounded animate-pulse" />
          </div>
          <div className="text-right">
            <div className="h-3 w-8 bg-slate-200 rounded animate-pulse mb-1" />
            <div className="h-4 w-12 bg-slate-200 rounded animate-pulse" />
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between mb-2">
            <div className="h-3 w-12 bg-slate-200 rounded animate-pulse" />
            <div className="h-3 w-10 bg-slate-200 rounded animate-pulse" />
          </div>
          <div className="progress-bar">
            <div className="progress-bar-fill bg-slate-200 animate-pulse" style={{ width: '60%' }} />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {Array.from({ length: count }).map((_, i) => renderSkeleton(i))}
    </>
  );
};
