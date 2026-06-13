import React, { useState } from 'react';
import { Calendar, X, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, startOfDay, endOfDay, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { zhCN } from 'date-fns/locale';

type QuickOption = 'today' | 'yesterday' | 'thisWeek' | 'lastWeek' | 'thisMonth' | 'lastMonth' | 'custom';

interface DateRange {
  start: Date;
  end: Date;
}

interface DateRangeFilterProps {
  value?: DateRange;
  onChange?: (range: DateRange) => void;
  onApply?: () => void;
  onCancel?: () => void;
  className?: string;
}

const quickOptions: { label: string; value: QuickOption }[] = [
  { label: '今日', value: 'today' },
  { label: '昨日', value: 'yesterday' },
  { label: '本周', value: 'thisWeek' },
  { label: '上周', value: 'lastWeek' },
  { label: '本月', value: 'thisMonth' },
  { label: '上月', value: 'lastMonth' },
  { label: '自定义', value: 'custom' },
];

export const DateRangeFilter: React.FC<DateRangeFilterProps> = ({
  value,
  onChange,
  onApply,
  onCancel,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedQuickOption, setSelectedQuickOption] = useState<QuickOption>('today');
  const [tempRange, setTempRange] = useState<DateRange>(
    value || { start: startOfDay(new Date()), end: endOfDay(new Date()) }
  );

  const getRangeFromQuickOption = (option: QuickOption): DateRange => {
    const now = new Date();
    switch (option) {
      case 'today':
        return { start: startOfDay(now), end: endOfDay(now) };
      case 'yesterday':
        return { start: startOfDay(subDays(now, 1)), end: endOfDay(subDays(now, 1)) };
      case 'thisWeek':
        return { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
      case 'lastWeek':
        return {
          start: startOfWeek(subDays(now, 7), { weekStartsOn: 1 }),
          end: endOfWeek(subDays(now, 7), { weekStartsOn: 1 }),
        };
      case 'thisMonth':
        return { start: startOfMonth(now), end: endOfMonth(now) };
      case 'lastMonth':
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return { start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) };
      default:
        return tempRange;
    }
  };

  const handleQuickSelect = (option: QuickOption) => {
    setSelectedQuickOption(option);
    if (option !== 'custom') {
      const range = getRangeFromQuickOption(option);
      setTempRange(range);
    }
  };

  const handleApply = () => {
    onChange?.(tempRange);
    onApply?.();
    setIsOpen(false);
  };

  const handleCancel = () => {
    onCancel?.();
    setIsOpen(false);
  };

  const displayText = value
    ? `${format(value.start, 'MM/dd', { locale: zhCN })} - ${format(value.end, 'MM/dd', { locale: zhCN })}`
    : '选择日期范围';

  return (
    <div className={cn('relative', className)}>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
      >
        <Calendar size={16} className="text-industrial-600" />
        <span className="text-sm font-medium text-slate-700">{displayText}</span>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden animate-fade-in">
          <div className="p-4 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-slate-800">选择日期范围</h4>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="p-4">
            <div className="flex flex-wrap gap-2 mb-4">
              {quickOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleQuickSelect(option.value)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                    selectedQuickOption === option.value
                      ? 'bg-industrial-700 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {selectedQuickOption === 'custom' && (
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="block text-xs text-slate-500 mb-1.5">开始日期</label>
                  <input
                    type="date"
                    value={format(tempRange.start, 'yyyy-MM-dd')}
                    onChange={(e) =>
                      setTempRange({ ...tempRange, start: new Date(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-industrial-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1.5">结束日期</label>
                  <input
                    type="date"
                    value={format(tempRange.end, 'yyyy-MM-dd')}
                    onChange={(e) =>
                      setTempRange({ ...tempRange, end: new Date(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-industrial-500"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-sm text-slate-500">
              <span>已选择范围</span>
              <span className="font-mono">
                {format(tempRange.start, 'yyyy-MM-dd', { locale: zhCN })} ~{' '}
                {format(tempRange.end, 'yyyy-MM-dd', { locale: zhCN })}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 px-4 py-3 bg-slate-50 border-t border-slate-200">
            <button
              onClick={handleCancel}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleApply}
              className="flex items-center gap-2 px-4 py-2 bg-industrial-700 text-white rounded-lg hover:bg-industrial-800 text-sm font-medium transition-colors"
            >
              <Check size={14} />
              应用
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
