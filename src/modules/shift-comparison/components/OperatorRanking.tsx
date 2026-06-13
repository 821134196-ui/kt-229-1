import { useMemo, useState } from 'react';
import { Loader2, Trophy, ArrowUpDown, User, Clock, Gauge, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OperatorOeeData, SortField, SortOrder } from '../types';
import { shiftNameMap } from '../types';

interface OperatorRankingProps {
  data: OperatorOeeData[];
  loading?: boolean;
  className?: string;
  onOperatorClick?: (operator: OperatorOeeData) => void;
}

const rankColors: Record<number, { bg: string; text: string; border: string }> = {
  1: { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
  2: { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200' },
  3: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
};

const rankIcons: Record<number, string> = {
  1: '🥇',
  2: '🥈',
  3: '🥉',
};

const columnConfig: Array<{
  key: SortField;
  label: string;
  icon: typeof User;
}> = [
  { key: 'oee', label: 'OEE', icon: Gauge },
  { key: 'output', label: '产量', icon: Package },
  { key: 'availability', label: '可用率', icon: Clock },
  { key: 'performance', label: '表现性', icon: Gauge },
  { key: 'quality', label: '质量率', icon: Gauge },
  { key: 'defectRate', label: '不良率', icon: Gauge },
];

export function OperatorRanking({
  data,
  loading = false,
  className = '',
  onOperatorClick,
}: OperatorRankingProps) {
  const [sortField, setSortField] = useState<SortField>('oee');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      if (sortField === 'defectRate') {
        aValue = a.defectQuantity / (a.output || 1);
        bValue = b.defectQuantity / (b.output || 1);
      }

      if (sortOrder === 'asc') {
        return aValue - bValue;
      }
      return bValue - aValue;
    });
  }, [data, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const formatValue = (field: SortField, value: number): string => {
    if (field === 'output') {
      return value.toLocaleString();
    }
    if (field === 'defectRate') {
      return `${value.toFixed(2)}%`;
    }
    return `${(value * 100).toFixed(1)}%`;
  };

  const getValueColor = (field: SortField, value: number): string => {
    if (field === 'defectRate') {
      const rate = value;
      if (rate < 1) return 'text-green-600 dark:text-green-400';
      if (rate < 3) return 'text-yellow-600 dark:text-yellow-400';
      return 'text-red-600 dark:text-red-400';
    }

    const percentage = value * 100;
    if (percentage >= 85) return 'text-green-600 dark:text-green-400';
    if (percentage >= 70) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getShiftColor = (shift: string): string => {
    const colorMap: Record<string, string> = {
      morning: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      afternoon: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      night: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    };
    return colorMap[shift] || 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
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
    <div
      className={cn(
        'bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6',
        className
      )}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="text-yellow-500" size={24} />
            操作员绩效排行
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            点击表头可按不同指标排序
          </p>
        </div>
      </div>

      {sortedData.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900 dark:text-white w-16">
                  排名
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900 dark:text-white">
                  操作员
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900 dark:text-white">
                  班次
                </th>
                {columnConfig.map((col) => (
                  <th
                    key={col.key}
                    className="text-right py-3 px-4 text-sm font-semibold text-slate-900 dark:text-white cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                    onClick={() => handleSort(col.key)}
                  >
                    <div className="flex items-center justify-end gap-1">
                      {col.label}
                      <ArrowUpDown
                        size={14}
                        className={cn(
                          'transition-colors',
                          sortField === col.key
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-slate-400'
                        )}
                      />
                    </div>
                  </th>
                ))}
                <th className="text-right py-3 px-4 text-sm font-semibold text-slate-900 dark:text-white">
                  工时
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedData.map((operator, index) => {
                const rank = index + 1;
                const rankStyle = rankColors[rank];
                const isTopThree = rank <= 3;

                return (
                  <tr
                    key={operator.operatorId}
                    className={cn(
                      'border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer',
                      isTopThree && rankStyle?.bg,
                      isTopThree && rankStyle?.border,
                      isTopThree && 'border-l-4'
                    )}
                    onClick={() => onOperatorClick?.(operator)}
                  >
                    <td className="py-4 px-4">
                      <div
                        className={cn(
                          'w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg',
                          isTopThree
                            ? `${rankStyle?.bg} ${rankStyle?.text}`
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        )}
                      >
                        {isTopThree ? rankIcons[rank] : rank}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                          {operator.operatorName.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {operator.operatorName}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {operator.employeeId}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={cn(
                          'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium',
                          getShiftColor(operator.shift)
                        )}
                      >
                        {operator.shiftName}
                      </span>
                    </td>
                    {columnConfig.map((col) => {
                      const value = col.key === 'defectRate'
                        ? operator.defectQuantity / (operator.output || 1)
                        : operator[col.key];
                      return (
                        <td
                          key={col.key}
                          className="py-4 px-4 text-right font-medium"
                        >
                          <span className={getValueColor(col.key, value)}>
                            {formatValue(col.key, value)}
                          </span>
                        </td>
                      );
                    })}
                    <td className="py-4 px-4 text-right">
                      <span className="text-slate-600 dark:text-slate-300">
                        {operator.workHours}h
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="text-5xl mb-4">👤</div>
          <p className="text-slate-600 dark:text-slate-400">暂无操作员数据</p>
        </div>
      )}

      <div className="mt-4 flex items-center justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-xl">🥇</span>
          <span className="text-slate-600 dark:text-slate-300">第1名</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xl">🥈</span>
          <span className="text-slate-600 dark:text-slate-300">第2名</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xl">🥉</span>
          <span className="text-slate-600 dark:text-slate-300">第3名</span>
        </div>
      </div>
    </div>
  );
}
