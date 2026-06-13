import React from 'react';
import { cn } from '@/lib/utils';

interface ContentLoaderProps {
  rows?: number;
  rowHeight?: string;
  gap?: string;
  className?: string;
}

export const ContentLoader: React.FC<ContentLoaderProps> = ({
  rows = 5,
  rowHeight = 'h-4',
  gap = 'gap-3',
  className,
}) => {
  const widths = ['w-full', 'w-11/12', 'w-10/12', 'w-11/12', 'w-9/12'];

  return (
    <div className={cn('flex flex-col', gap, className)}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className={cn(
            rowHeight,
            widths[i % widths.length],
            'bg-slate-200 rounded animate-pulse'
          )}
          style={{ animationDelay: `${i * 50}ms` }}
        />
      ))}
    </div>
  );
};
