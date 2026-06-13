import React from 'react';
import { cn } from '@/lib/utils';
import type { Shift } from '@/shared/types/production';

export type ShiftType = 'all' | Shift;

interface ShiftOption {
  value: ShiftType;
  label: string;
  timeRange: string;
}

const shiftOptions: ShiftOption[] = [
  { value: 'all', label: '全部', timeRange: '00:00 - 24:00' },
  { value: 'morning', label: '早班', timeRange: '08:00 - 16:00' },
  { value: 'afternoon', label: '中班', timeRange: '16:00 - 24:00' },
  { value: 'night', label: '晚班', timeRange: '00:00 - 08:00' },
];

interface ShiftFilterProps {
  value?: Shift | undefined;
  onChange?: (value: Shift | undefined) => void;
  includeAll?: boolean;
  className?: string;
}

export const ShiftFilter: React.FC<ShiftFilterProps> = ({
  value,
  onChange,
  includeAll = true,
  className,
}) => {
  const actualValue: ShiftType = value ?? 'all';
  const options = includeAll ? shiftOptions : shiftOptions.slice(1);

  const handleChange = (newValue: ShiftType) => {
    if (newValue === 'all') {
      onChange?.(undefined);
    } else {
      onChange?.(newValue);
    }
  };
  return (
    <div className={cn('flex items-center gap-2', className)}>
      {shiftOptions.map((option) => (
        <button
          key={option.value}
          onClick={() => handleChange(option.value)}
          className={cn(
            'relative px-4 py-2 rounded-lg text-sm font-medium transition-all group',
            value === option.value
              ? 'bg-industrial-700 text-white shadow-lg shadow-industrial-700/20'
              : 'bg-white border border-slate-200 text-slate-600 hover:border-industrial-300 hover:text-industrial-700'
          )}
        >
          <div className="flex flex-col items-center">
            <span>{option.label}</span>
            <span
              className={cn(
                'text-xs mt-0.5',
                value === option.value ? 'text-industrial-200' : 'text-slate-400'
              )}
            >
              {option.timeRange}
            </span>
          </div>
          {value === option.value && (
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
          )}
        </button>
      ))}
    </div>
  );
};
