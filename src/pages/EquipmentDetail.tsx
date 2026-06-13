import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Cpu,
  Building,
  Factory,
  Calendar,
  TrendingUp,
  Clock,
  Activity,
  Zap,
  ShieldCheck,
} from 'lucide-react';
import { useOeeCalculation } from '@/modules/oee-engine';
import { useDowntimeAnalysis } from '@/modules/downtime-analysis';
import { OeeTrendChart, ParetoBarChart } from '@/modules/visualization';
import { EquipmentTimeline } from '@/modules/hierarchy-drill';
import { MetricCard } from '@/shared/components/Cards';
import { SkeletonCard } from '@/shared/components/Loading';
import { Button } from '@/shared/components';
import { useDataStore } from '@/store/useDataStore';
import { formatPercentage, formatDuration } from '@/shared/utils/numberUtils';
import { formatDate } from '@/shared/utils/dateUtils';
import { cn } from '@/lib/utils';
import type { OeeTrendData, ParetoData } from '@/modules/visualization';

const EquipmentDetail: React.FC = () => {
  const { equipmentId } = useParams<{ equipmentId: string }>();
  const navigate = useNavigate();
  const [error, setError] = useState<Error | null>(null);

  const { getEquipmentById, getProductionLineById, getWorkshopById, isLoaded, loadMockData } =
    useDataStore();

  const equipment = equipmentId ? getEquipmentById(equipmentId) : undefined;
  const productionLine = equipment
    ? getProductionLineById(equipment.productionLineId)
    : undefined;
  const workshop = equipment
    ? getWorkshopById(equipment.workshopId)
    : undefined;

  const { overallOee, trends, loading: oeeLoading } = useOeeCalculation({
    equipmentIds: equipmentId ? [equipmentId] : undefined,
  });

  const { paretoData, loading: downtimeLoading } = useDowntimeAnalysis({
    equipmentIds: equipmentId ? [equipmentId] : undefined,
  });

  useEffect(() => {
    if (!isLoaded) {
      try {
        loadMockData();
      } catch (e) {
        setError(e instanceof Error ? e : new Error('加载数据失败'));
      }
    }
  }, [isLoaded, loadMockData]);

  const trendChartData: OeeTrendData[] = useMemo(() => {
    return trends.map((point) => ({
      timestamp: point.timestamp,
      oee: point.oee * 100,
      availability: point.availability * 100,
      performance: point.performance * 100,
      quality: point.quality * 100,
    }));
  }, [trends]);

  const lossData: ParetoData[] = useMemo(() => {
    return paretoData.map((item) => ({
      category: item.reasonName,
      value: item.duration,
      percentage: item.percentage * 100,
      cumulative: item.cumulativePercentage * 100,
    }));
  }, [paretoData]);

  const loading = oeeLoading || downtimeLoading || !isLoaded;

  if (error) {
    return (
      <div className="p-6 text-center">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600 font-medium">{error.message}</p>
        <Button onClick={() => navigate(-1)} className="mt-4">
          返回
        </Button>
      </div>
    );
  }

  if (!equipment && !loading) {
    return (
      <div className="p-6 text-center">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
        <p className="text-amber-600 font-medium">设备不存在</p>
        <Button onClick={() => navigate(-1)} className="mt-4">
          返回
        </Button>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'bg-emerald-500';
      case 'stopped':
        return 'bg-red-500';
      case 'idle':
        return 'bg-amber-500';
      case 'maintenance':
        return 'bg-blue-500';
      default:
        return 'bg-slate-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'running':
        return '运行中';
      case 'stopped':
        return '已停机';
      case 'idle':
        return '空闲';
      case 'maintenance':
        return '维护中';
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="secondary"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            返回
          </Button>
          <h1 className="text-2xl font-bold text-slate-900 border-l-4 border-industrial-600 pl-4 py-1">
            设备详情
          </h1>
        </div>

        {loading ? (
          <SkeletonCard count={1} />
        ) : (
          <div className="metric-card">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="p-4 bg-gradient-to-br from-industrial-600 to-industrial-800 rounded-2xl text-white shadow-lg">
                  <Cpu className="w-10 h-10" />
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-slate-900">
                      {equipment?.name}
                    </h2>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-white',
                        getStatusColor(equipment?.status || '')
                      )}
                    >
                      <span className="w-2 h-2 rounded-full bg-white" />
                      {getStatusText(equipment?.status || '')}
                    </span>
                  </div>
                  <p className="text-slate-500 mt-1">设备编号: {equipment?.code}</p>
                  <div className="flex items-center gap-4 mt-3 text-sm text-slate-600">
                    <span className="flex items-center gap-1">
                      <Building className="w-4 h-4" />
                      {workshop?.name}
                    </span>
                    <span className="flex items-center gap-1">
                      <Factory className="w-4 h-4" />
                      {productionLine?.name}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-right">
                  <p className="text-sm text-slate-500">标准节拍</p>
                  <p className="text-lg font-bold text-slate-800">
                    {equipment?.standardCycleTime} 秒/件
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-500">额定产能</p>
                  <p className="text-lg font-bold text-slate-800">
                    {equipment?.ratedCapacity.toLocaleString()} 件/天
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {loading ? (
            <SkeletonCard count={4} />
          ) : (
            <>
              <MetricCard
                title="当前 OEE"
                value={overallOee ? formatPercentage(overallOee.oee) : '-'}
                unit="%"
                target={85}
                progress={overallOee ? overallOee.oee * 100 : 0}
                gradientFrom="from-industrial-600"
                gradientTo="to-industrial-800"
                icon={<TrendingUp size={24} />}
              />
              <MetricCard
                title="可用率"
                value={overallOee ? formatPercentage(overallOee.availability) : '-'}
                unit="%"
                target={90}
                progress={overallOee ? overallOee.availability * 100 : 0}
                gradientFrom="from-emerald-600"
                gradientTo="to-emerald-800"
                icon={<Activity size={24} />}
              />
              <MetricCard
                title="表现性"
                value={overallOee ? formatPercentage(overallOee.performance) : '-'}
                unit="%"
                target={95}
                progress={overallOee ? overallOee.performance * 100 : 0}
                gradientFrom="from-amber-600"
                gradientTo="to-amber-800"
                icon={<Zap size={24} />}
              />
              <MetricCard
                title="质量率"
                value={overallOee ? formatPercentage(overallOee.quality) : '-'}
                unit="%"
                target={98}
                progress={overallOee ? overallOee.quality * 100 : 0}
                gradientFrom="from-blue-600"
                gradientTo="to-blue-800"
                icon={<ShieldCheck size={24} />}
              />
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="metric-card">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3 flex items-center gap-2">
              <Clock className="w-5 h-5 text-industrial-600" />
              24小时运行时间线
            </h2>
            {loading ? (
              <div className="h-48 bg-slate-100 rounded animate-pulse" />
            ) : (
              equipment && (
                <EquipmentTimeline
                  equipment={{
                    id: equipment.id,
                    name: equipment.name,
                    type: 'equipment',
                    code: equipment.code,
                    status: equipment.status as 'running' | 'stopped' | 'idle' | 'maintenance',
                  }}
                />
              )
            )}
          </div>

          <div className="metric-card">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-industrial-600" />
              停机原因分布
            </h2>
            {loading ? (
              <div className="h-64 bg-slate-100 rounded animate-pulse" />
            ) : (
              <ParetoBarChart data={lossData} height={256} showLegend={true} />
            )}
          </div>
        </div>

        <div className="metric-card">
          <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3">
            OEE 趋势 (最近7天)
          </h2>
          {loading ? (
            <div className="h-80 bg-slate-100 rounded animate-pulse" />
          ) : (
            <OeeTrendChart
              data={trendChartData}
              height={320}
              showLegend={true}
              targetValue={85}
              loading={loading}
            />
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="metric-card">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Building className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">所属车间</p>
                <p className="font-semibold text-slate-800">
                  {workshop?.name || '-'}
                </p>
              </div>
            </div>
            <div className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">
              <p>车间编号: {workshop?.id || '-'}</p>
              <p className="mt-1">
                产线数量: {workshop?.productionLineIds.length || 0} 条
              </p>
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <Factory className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">所属产线</p>
                <p className="font-semibold text-slate-800">
                  {productionLine?.name || '-'}
                </p>
              </div>
            </div>
            <div className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">
              <p>产线编号: {productionLine?.id || '-'}</p>
              <p className="mt-1">
                设备数量: {productionLine?.equipmentIds.length || 0} 台
              </p>
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Cpu className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">设备信息</p>
                <p className="font-semibold text-slate-800">
                  {equipment?.name || '-'}
                </p>
              </div>
            </div>
            <div className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">
              <p>设备编号: {equipment?.code || '-'}</p>
              <p className="mt-1">标准节拍: {equipment?.standardCycleTime || 0} 秒</p>
              <p className="mt-1">额定产能: {equipment?.ratedCapacity?.toLocaleString() || 0} 件/天</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EquipmentDetail;
