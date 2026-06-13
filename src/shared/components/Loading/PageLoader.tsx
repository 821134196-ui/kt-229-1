import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PageLoaderProps {
  text?: string;
  className?: string;
}

export const PageLoader: React.FC<PageLoaderProps> = ({
  text = '加载中...',
  className,
}) => {
  return (
    <div
      className={cn(
        'fixed inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-50',
        className
      )}
    >
      <div className="relative">
        <div className="w-16 h-16 border-4 border-industrial-100 rounded-full" />
        <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-industrial-700 rounded-full animate-spin" />
        <Loader2
          size={28}
          className="absolute inset-0 m-auto text-industrial-700 animate-spin"
        />
      </div>
      <p className="mt-4 text-slate-600 font-medium animate-pulse">{text}</p>
    </div>
  );
};
