import React from 'react';
import { cn } from '@/lib/utils';

interface InfoCardProps {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  contentClassName?: string;
}

export const InfoCard: React.FC<InfoCardProps> = ({
  title,
  icon,
  children,
  footer,
  className,
  contentClassName,
}) => {
  return (
    <div className={cn('industrial-card overflow-hidden', className)}>
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50/50">
        {icon && (
          <div className="p-2 bg-industrial-100 rounded-lg text-industrial-700">
            {icon}
          </div>
        )}
        <h3 className="font-semibold text-slate-800">{title}</h3>
      </div>
      <div className={cn('p-5', contentClassName)}>{children}</div>
      {footer && (
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50/30">
          {footer}
        </div>
      )}
    </div>
  );
};
