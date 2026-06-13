import React, { useEffect, useState } from 'react';
import {
  Gauge,
  Activity,
  Zap,
  ShieldCheck,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import { useOeeCalculation } from '@/modules/oee-engine';
import { useDowntimeAnalysis } from '@/modules/downtime-analysis';
import {
  StatusMatrixChart,
  ParetoBarChart,
} from '@/modules/visualization';
import { MetricCard } from '@/shared/components/Cards';
import { SkeletonCard } from '@/shared/components/Loading';
import { useDataStore } from '@/store/useDataStore';
import type { StatusMatrixData, ParetoData } from '@/modules/visualization';

const formatPercentage = (value: number): string => {
  return (value * 100).toFixed(1);
};

const Dashboard: React.FC = () => {
  const [error, setError] = useState<Error | null>(null);
  const loadMockData = useDataStore((state) => state.loadMockData);
  const isLoaded = useDataStore((state) => state.isLoaded);

  const { overallOee, loading: oeeLoading } = useOeeCalculation();
  const { paretoData, repeatedFaults, loading: downtimeLoading } = useDowntimeAnalysis();

  useEffect(() => {
    try {
      loadMockData();
    } catch (e) {
      setError(e instanceof Error ? e : new Error('加载数据失败'));
    }
  }, [loadMockData]);

  if (error) {
    return (
      <div className="p-6 text-center">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600 font-medium">{error.message}</p>
      </div>
    );
  }

  const loading = oeeLoading || downtimeLoading || !isLoaded;

  const metricCards = [
    {
      title: 'OEE 综合效率',
      value: overallOee ? formatPercentage(overallOee.oee) : '-',
      unit: '%',
      trend: 2.3,
      trendLabel: '较昨日',
      target: 85,
      progress: overallOee ? overallOee.oee : 0,
      gradientFrom: 'from-industrial-600',
      gradientTo: 'to-industrial-800',
      icon: <Gauge size={24} />,
    },
    {
      title: '可用率',
      value: overallOee ? formatPercentage(overallOee.availability) : '-',
      unit: '%',
      trend: 1.5,
      trendLabel: '较昨日',
      target: 90,
      progress: overallOee ? overallOee.availability : 0,
      gradientFrom: 'from-emerald-600',
      gradientTo: 'to-emerald-800',
      icon: <Activity size={24} />,
    },
    {
      title: '表现性',
      value: overallOee ? formatPercentage(overallOee.performance) : '-',
      unit: '%',
      trend: 0.8,
      trendLabel: '较昨日',
      target: 95,
      progress: overallOee ? overallOee.performance : 0,
      gradientFrom: 'from-amber-600',
      gradientTo: 'to-amber-800',
      icon: <Zap size={24} />,
    },
    {
      title: '质量率',
      value: overallOee ? formatPercentage(overallOee.quality) : '-',
      unit: '%',
      trend: -0.3,
      trendLabel: '较昨日',
      target: 98,
      progress: overallOee ? overallOee.quality : 0,
      gradientFrom: 'from-blue-600',
      gradientTo: 'to-blue-800',
      icon: <ShieldCheck size={24} />,
    },
  ];

  const lossData: ParetoData[] = overallOee?.losses.map((loss) => ({
    category: loss.lossTypeId,
    value: loss.duration,
    percentage: loss.percentage || 0,
  })) || [];

  const statusMatrixData: StatusMatrixData[] = [
    { equipment: 'CNC-001', time: '08:00', status: 'running' },
    { equipment: 'CNC-001', time: '09:00', status: 'running' },
    { equipment: 'CNC-001', time: '10:00', status: 'downtime' },
    { equipment: 'CNC-001', time: '11:00', status: 'running' },
    { equipment: 'CNC-002', time: '08:00', status: 'running' },
    { equipment: 'CNC-002', time: '09:00', status: 'standby' },
    { equipment: 'CNC-002', time: '10:00', status: 'running' },
    { equipment: 'CNC-002', time: '11:00', status: 'maintenance' },
    { equipment: 'CNC-003', time: '08:00', status: 'running' },
    { equipment: 'CNC-003', time: '09:00', status: 'running' },
    { equipment: 'CNC-003', time: '10:00', status: 'running' },
    { equipment: 'CNC-003', time: '11:00', status: 'running' },
  ];

  const topReasons = repeatedFaults.slice(0, 5);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900 border-l-4 border-industrial-600 pl-4 py-1">
            OEE 综合仪表盘
          </h1>
          <div className="text-sm text-slate-500">
            <Clock className="w-4 h-4 inline mr-1" />
            {new Date().toLocaleDateString('zh-CN', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading ? (
            <SkeletonCard count={4} />
          ) : (
            metricCards.map((card, index) => (
              <MetricCard key={index} {...card} />
            ))
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="metric-card">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3">
              六大损失分解
            </h2>
            {loading ? (
              <div className="h-64 bg-slate-100 rounded animate-pulse" />
            ) : (
              <ParetoBarChart
                data={lossData}
                height={256}
                showLegend={true}
              />
            )}
          </div>

          <div className="metric-card">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3">
              设备状态矩阵
            </h2>
            {loading ? (
              <div className="h-64 bg-slate-100 rounded animate-pulse" />
            ) : (
              <StatusMatrixChart
                data={statusMatrixData}
                height={256}
                showLegend={true}
              />
            )}
          </div>
        </div>

        <div className="metric-card">
          <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3">
            停机原因 Top 5
          </h2>
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="h-12 bg-slate-100 rounded animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {topReasons.map((reason, index) => (
                <div
                  key={reason.reasonCode}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <span className="w-8 h-8 flex items-center justify-center bg-industrial-100 text-industrial-700 font-bold rounded-full text-sm">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-medium text-slate-800">
                        {reason.reasonName}
                      </p>
                      <p className="text-sm text-slate-500">
                        {reason.reasonCode} · {reason.equipmentName}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">
                      {reason.totalDowntime.toFixed(1)} 分钟
                    </p>
                    <p className="text-sm text-slate-500">
                      {reason.faultCount} 次
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
