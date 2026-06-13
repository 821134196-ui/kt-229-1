import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  Calendar,
  Factory,
  Tag,
  TrendingUp,
  Clock,
} from 'lucide-react';
import {
  useDowntimeAnalysis,
  MtbfMttrCard,
  ParetoChart,
  RepeatedFaultRanking,
} from '@/modules/downtime-analysis';
import {
  DateRangeFilter,
  EquipmentSelector,
} from '@/shared/components/Filters';
import { SkeletonCard } from '@/shared/components/Loading';
import { formatDuration } from '@/shared/utils/numberUtils';
import { cn } from '@/lib/utils';
import type { TimePeriod } from '@/shared/types/oee';
import type { DowntimeTrendPoint } from '@/modules/downtime-analysis';

const DowntimeAnalysis: React.FC = () => {
  const [error, setError] = useState<Error | null>(null);
  const [dateRange, setDateRange] = useState<{ start: Date; end: Date } | undefined>();
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const period: TimePeriod | undefined = dateRange
    ? { ...dateRange, granularity: 'day' }
    : undefined;

  const {
    paretoData,
    reliabilityMetrics,
    repeatedFaults,
    trendData,
    byCategory,
    loading,
  } = useDowntimeAnalysis({
    equipmentIds: selectedEquipment.length > 0 ? selectedEquipment : undefined,
    period,
  });

  const categories = useMemo(() => {
    const cats = Object.keys(byCategory);
    return ['all', ...cats];
  }, [byCategory]);

  const trendChartData = useMemo(() => {
    return trendData.map((point: DowntimeTrendPoint) => ({
      date: new Date(point.date).toLocaleDateString('zh-CN'),
      duration: point.duration,
      count: point.count,
    }));
  }, [trendData]);

  if (error) {
    return (
      <div className="p-6 text-center">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600 font-medium">{error.message}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-bold text-slate-900 border-l-4 border-industrial-600 pl-4 py-1">
          停机原因分析
        </h1>

        <div className="metric-card">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Calendar className="w-4 h-4" />
              <span>时间范围:</span>
            </div>
            <DateRangeFilter
              value={dateRange}
              onChange={(range) => {
                try {
                  setDateRange(range);
                } catch (e) {
                  setError(e instanceof Error ? e : new Error('设置日期范围失败'));
                }
              }}
            />

            <div className="w-px h-8 bg-slate-200 mx-2" />

            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Factory className="w-4 h-4" />
              <span>设备:</span>
            </div>
            <EquipmentSelector
              selectedIds={selectedEquipment}
              onChange={(ids) => {
                try {
                  setSelectedEquipment(ids);
                } catch (e) {
                  setError(e instanceof Error ? e : new Error('选择设备失败'));
                }
              }}
            />

            <div className="w-px h-8 bg-slate-200 mx-2" />

            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Tag className="w-4 h-4" />
              <span>分类:</span>
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-industrial-500"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? '全部分类' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {loading ? (
            <SkeletonCard count={2} />
          ) : (
            <MtbfMttrCard
              metrics={reliabilityMetrics}
              targetMTBF={100}
              targetMTTR={30}
              className="lg:col-span-2"
            />
          )}
        </div>

        <div className="metric-card">
          <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3">
            帕累托分析 - 停机原因分布
          </h2>
          {loading ? (
            <div className="h-96 bg-slate-100 rounded animate-pulse" />
          ) : (
            <ParetoChart
              data={paretoData}
              height={384}
              show80Line={true}
            />
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="metric-card h-full">
              <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3">
                重复故障排行
              </h2>
              {loading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="h-16 bg-slate-100 rounded animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                <RepeatedFaultRanking data={repeatedFaults} />
              )}
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
            {Object.entries(byCategory).slice(0, 4).map(([category, data], index) => (
              <div key={category} className="metric-card">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-slate-600">
                    {category}
                  </span>
                  <span
                    className={cn(
                      'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white',
                      index === 0 && 'bg-red-500',
                      index === 1 && 'bg-orange-500',
                      index === 2 && 'bg-amber-500',
                      index === 3 && 'bg-blue-500'
                    )}
                  >
                    {index + 1}
                  </span>
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {formatDuration(data.duration)}
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  {data.count} 次停机
                </p>
                <div className="mt-3 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full',
                      index === 0 && 'bg-red-500',
                      index === 1 && 'bg-orange-500',
                      index === 2 && 'bg-amber-500',
                      index === 3 && 'bg-blue-500'
                    )}
                    style={{
                      width: `${Math.min(
                        (data.duration /
                          Math.max(
                            ...Object.values(byCategory).map((d) => d.duration)
                          )) *
                          100,
                        100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="metric-card">
          <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-industrial-600" />
            停机趋势
          </h2>
          {loading ? (
            <div className="h-64 bg-slate-100 rounded animate-pulse" />
          ) : (
            <div className="h-64">
              <svg
                viewBox="0 0 800 256"
                className="w-full h-full"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="trendGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#EF4444" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
                  </linearGradient>
                </defs>

                <line
                  x1="60"
                  y1="20"
                  x2="60"
                  y2="220"
                  stroke="#E5E7EB"
                  strokeWidth="1"
                />
                <line
                  x1="60"
                  y1="220"
                  x2="780"
                  y2="220"
                  stroke="#E5E7EB"
                  strokeWidth="1"
                />

                {trendChartData.length > 0 && (
                  <>
                    <path
                      d={`
                        M 60 220
                        ${trendChartData
                          .map((point, i) => {
                            const x =
                              60 +
                              (i / (trendChartData.length - 1 || 1)) * 720;
                            const maxDuration = Math.max(
                              ...trendChartData.map((d) => d.duration)
                            );
                            const y =
                              220 -
                              (point.duration / (maxDuration || 1)) * 200;
                            return `L ${x} ${y}`;
                          })
                          .join(' ')}
                        L 780 220
                        Z
                      `}
                      fill="url(#trendGradient)"
                    />

                    <path
                      d={`
                        ${trendChartData
                          .map((point, i) => {
                            const x =
                              60 +
                              (i / (trendChartData.length - 1 || 1)) * 720;
                            const maxDuration = Math.max(
                              ...trendChartData.map((d) => d.duration)
                            );
                            const y =
                              220 -
                              (point.duration / (maxDuration || 1)) * 200;
                            return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
                          })
                          .join(' ')}
                      `}
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth="2"
                    />

                    {trendChartData.map((point, i) => {
                      const x =
                        60 +
                        (i / (trendChartData.length - 1 || 1)) * 720;
                      const maxDuration = Math.max(
                        ...trendChartData.map((d) => d.duration)
                      );
                      const y =
                        220 -
                        (point.duration / (maxDuration || 1)) * 200;
                      return (
                        <g key={i}>
                          <circle
                            cx={x}
                            cy={y}
                            r="4"
                            fill="#EF4444"
                            stroke="white"
                            strokeWidth="2"
                          />
                          {i % Math.ceil(trendChartData.length / 6) === 0 && (
                            <text
                              x={x}
                              y="240"
                              textAnchor="middle"
                              fill="#6B7280"
                              fontSize="10"
                            >
                              {point.date.slice(5)}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </>
                )}

                <text
                  x="30"
                  y="120"
                  textAnchor="middle"
                  fill="#6B7280"
                  fontSize="10"
                  transform="rotate(-90, 30, 120)"
                >
                  停机时长(分钟)
                </text>
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DowntimeAnalysis;
