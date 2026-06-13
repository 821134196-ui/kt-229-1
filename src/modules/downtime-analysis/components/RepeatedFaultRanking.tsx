import { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, ArrowUpDown, ExternalLink, AlertTriangle } from 'lucide-react';
import type { RepeatedFault, SortField } from '../types';
import { cn } from '@/lib/utils';

interface RepeatedFaultRankingProps {
  data: RepeatedFault[];
  onRowClick?: (item: RepeatedFault) => void;
  className?: string;
  defaultSort?: SortField;
}

export function RepeatedFaultRanking({
  data,
  onRowClick,
  className,
  defaultSort = 'faultCount',
}: RepeatedFaultRankingProps) {
  const [sortField, setSortField] = useState<SortField>(defaultSort);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const sortedData = useMemo(() => {
    const sorted = [...data].sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
    });
    return sorted;
  }, [data, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-4 h-4 text-gray-400" />;
    }
    return sortOrder === 'asc' ? (
      <ChevronUp className="w-4 h-4 text-blue-600" />
    ) : (
      <ChevronDown className="w-4 h-4 text-blue-600" />
    );
  };

  const getRankBadge = (index: number) => {
    if (index === 0) {
      return (
        <span className="w-6 h-6 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center">
          1
        </span>
      );
    }
    if (index === 1) {
      return (
        <span className="w-6 h-6 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center">
          2
        </span>
      );
    }
    if (index === 2) {
      return (
        <span className="w-6 h-6 rounded-full bg-yellow-500 text-white text-xs font-bold flex items-center justify-center">
          3
        </span>
      );
    }
    return (
      <span className="w-6 h-6 rounded-full bg-gray-200 text-gray-600 text-xs font-medium flex items-center justify-center">
        {index + 1}
      </span>
    );
  };

  const getSeverityColor = (faultCount: number, totalDowntime: number) => {
    if (faultCount >= 10 || totalDowntime >= 500) return 'bg-red-50 border-red-200';
    if (faultCount >= 5 || totalDowntime >= 200) return 'bg-orange-50 border-orange-200';
    return 'bg-gray-50 border-gray-200';
  };

  return (
    <div className={cn('bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden', className)}>
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-red-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900">重复故障排行</h3>
              <p className="text-xs text-gray-500">Top {Math.min(data.length, 10)} 高频故障</p>
            </div>
          </div>
          <div className="text-xs text-gray-500">
            共 <span className="font-medium text-gray-700">{data.length}</span> 条记录
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
                排名
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                设备名称
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                故障原因
              </th>
              <th
                className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                onClick={() => handleSort('faultCount')}
              >
                <div className="flex items-center justify-end gap-1">
                  故障次数
                  <SortIcon field="faultCount" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                onClick={() => handleSort('totalDowntime')}
              >
                <div className="flex items-center justify-end gap-1">
                  停机时长
                  <SortIcon field="totalDowntime" />
                </div>
              </th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {sortedData.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-gray-500">
                  <div className="flex flex-col items-center gap-2">
                    <AlertTriangle className="w-12 h-12 text-gray-300" />
                    <p>暂无重复故障数据</p>
                  </div>
                </td>
              </tr>
            ) : (
              sortedData.slice(0, 10).map((item, index) => (
                <tr
                  key={`${item.equipmentId}-${item.reasonCode}`}
                  className={cn(
                    'border transition-colors',
                    onRowClick && 'cursor-pointer hover:bg-blue-50',
                    getSeverityColor(item.faultCount, item.totalDowntime)
                  )}
                  onClick={() => onRowClick?.(item)}
                >
                  <td className="px-4 py-3">{getRankBadge(index)}</td>
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium text-gray-900">{item.equipmentName}</div>
                    <div className="text-xs text-gray-500">ID: {item.equipmentId}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm text-gray-900">{item.reasonName}</div>
                    <div className="text-xs text-gray-500">代码: {item.reasonCode}</div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={cn(
                        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold',
                        item.faultCount >= 10
                          ? 'bg-red-100 text-red-800'
                          : item.faultCount >= 5
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-gray-100 text-gray-800'
                      )}
                    >
                      {item.faultCount} 次
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="text-sm font-medium text-gray-900">
                      {item.totalDowntime.toFixed(0)} 分钟
                    </div>
                    <div className="text-xs text-gray-500">
                      {(item.totalDowntime / 60).toFixed(1)} 小时
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {onRowClick && (
                      <button
                        className="p-1.5 rounded-md text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRowClick(item);
                        }}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {sortedData.length > 10 && (
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 text-center text-xs text-gray-500">
          仅显示前 10 条记录
        </div>
      )}
    </div>
  );
}
