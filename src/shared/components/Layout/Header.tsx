import React, { useState } from 'react';
import {
  Menu,
  Bell,
  Settings,
  User,
  Calendar,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface HeaderProps {
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  isLoading?: boolean;
}

interface DateRangeOption {
  label: string;
  value: string;
}

const dateRangeOptions: DateRangeOption[] = [
  { label: '今日', value: 'today' },
  { label: '昨日', value: 'yesterday' },
  { label: '本周', value: 'week' },
  { label: '上周', value: 'lastWeek' },
  { label: '本月', value: 'month' },
  { label: '上月', value: 'lastMonth' },
  { label: '自定义', value: 'custom' },
];

export const Header: React.FC<HeaderProps> = ({
  sidebarCollapsed,
  onToggleSidebar,
  isLoading = false,
}) => {
  const [selectedRange, setSelectedRange] = useState<string>('today');
  const [showDateDropdown, setShowDateDropdown] = useState(false);

  const currentDate = format(new Date(), 'yyyy年MM月dd日 EEEE', { locale: zhCN });

  return (
    <header
      className={cn(
        'fixed top-0 right-0 h-16 bg-white border-b border-slate-200 z-30 transition-all duration-300',
        sidebarCollapsed ? 'left-16' : 'left-64'
      )}
    >
      <div className="h-full px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors lg:hidden"
          >
            <Menu size={20} />
          </button>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold text-industrial-800">
              OEE 设备综合效率分析平台
            </h1>
            <p className="text-xs text-slate-500">{currentDate}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              onClick={() => setShowDateDropdown(!showDateDropdown)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
            >
              <Calendar size={16} className="text-industrial-600" />
              <span className="text-sm font-medium">
                {dateRangeOptions.find((opt) => opt.value === selectedRange)?.label ||
                  '选择时间范围'}
              </span>
              <ChevronDown size={14} className="text-slate-400" />
            </button>

            {showDateDropdown && (
              <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-slate-200 rounded-lg shadow-lg z-50 py-1">
                {dateRangeOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setSelectedRange(option.value);
                      setShowDateDropdown(false);
                    }}
                    className={cn(
                      'w-full text-left px-4 py-2 text-sm hover:bg-slate-50 transition-colors',
                      selectedRange === option.value &&
                        'bg-industrial-50 text-industrial-700 font-medium'
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {isLoading && (
            <div className="flex items-center gap-2 text-sm text-amber-600">
              <Loader2 size={16} className="animate-spin" />
              <span className="hidden sm:inline">数据加载中...</span>
            </div>
          )}

          <button className="p-2 rounded-lg hover:bg-slate-100 transition-colors relative">
            <Bell size={20} className="text-slate-600" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          <button className="p-2 rounded-lg hover:bg-slate-100 transition-colors">
            <Settings size={20} className="text-slate-600" />
          </button>

          <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
            <div className="w-9 h-9 bg-industrial-100 rounded-full flex items-center justify-center">
              <User size={18} className="text-industrial-700" />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-slate-800">管理员</p>
              <p className="text-xs text-slate-500">admin@oee.com</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
