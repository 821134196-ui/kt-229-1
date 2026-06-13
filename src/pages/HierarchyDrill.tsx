import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Building,
  Factory,
  Cpu,
  ChevronRight,
} from 'lucide-react';
import {
  useHierarchyDrill,
  HierarchyBreadcrumb,
  HierarchyNavigator,
  EquipmentTimeline,
} from '@/modules/hierarchy-drill';
import { MetricCard } from '@/shared/components/Cards';
import { SkeletonCard } from '@/shared/components/Loading';
import { formatPercentage } from '@/shared/utils/numberUtils';
import { cn } from '@/lib/utils';

const HierarchyDrill: React.FC = () => {
  const [error, setError] = useState<Error | null>(null);

  const {
    currentLevel,
    selectedEquipment,
    breadcrumb,
    currentData,
    drillDown,
    drillUp,
    loading,
  } = useHierarchyDrill();

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'workshop':
        return <Building className="w-5 h-5" />;
      case 'productionLine':
        return <Factory className="w-5 h-5" />;
      case 'equipment':
        return <Cpu className="w-5 h-5" />;
      default:
        return <Building className="w-5 h-5" />;
    }
  };

  const getLevelGradient = (level: string) => {
    switch (level) {
      case 'workshop':
        return { from: 'from-blue-500', to: 'to-blue-700' };
      case 'productionLine':
        return { from: 'from-emerald-500', to: 'to-emerald-700' };
      case 'equipment':
        return { from: 'from-amber-500', to: 'to-amber-700' };
      default:
        return { from: 'from-slate-500', to: 'to-slate-700' };
    }
  };

  if (error) {
    return (
      <div className="p-6 text-center">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600 font-medium">{error.message}</p>
      </div>
    );
  }

  const aggregateMetrics = currentData.length > 0 && currentData[0]?.metrics
    ? {
        oee: currentData.reduce((sum, d) => sum + (d.metrics?.oee || 0), 0) / currentData.length,
        availability: currentData.reduce((sum, d) => sum + (d.metrics?.availability || 0), 0) / currentData.length,
        performance: currentData.reduce((sum, d) => sum + (d.metrics?.performance || 0), 0) / currentData.length,
        quality: currentData.reduce((sum, d) => sum + (d.metrics?.quality || 0), 0) / currentData.length,
        totalOutput: currentData.reduce((sum, d) => sum + (d.metrics?.output || 0), 0),
        totalDowntime: currentData.reduce((sum, d) => sum + (d.metrics?.downtime || 0), 0),
      }
    : null;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900 border-l-4 border-industrial-600 pl-4 py-1">
            层级下钻分析
          </h1>
          {currentLevel !== 'workshop' && (
            <button
              onClick={drillUp}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors text-sm font-medium text-slate-700"
            >
              <ArrowLeft className="w-4 h-4" />
              返回上一级
            </button>
          )}
        </div>

        <div className="metric-card">
          <HierarchyBreadcrumb
            items={breadcrumb}
            onNavigate={(index) => {
              try {
                const item = breadcrumb[index];
                if (item.level && item.id) {
                  drillDown(item.level, item.id);
                }
              } catch (e) {
                setError(e instanceof Error ? e : new Error('导航失败'));
              }
            }}
          />
        </div>

        {aggregateMetrics && (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="metric-card">
              <p className="text-sm text-slate-500">平均 OEE</p>
              <p className="text-xl font-bold text-industrial-600 mt-1">
                {formatPercentage(aggregateMetrics.oee)}
              </p>
            </div>
            <div className="metric-card">
              <p className="text-sm text-slate-500">平均可用率</p>
              <p className="text-xl font-bold text-emerald-600 mt-1">
                {formatPercentage(aggregateMetrics.availability)}
              </p>
            </div>
            <div className="metric-card">
              <p className="text-sm text-slate-500">平均表现性</p>
              <p className="text-xl font-bold text-amber-600 mt-1">
                {formatPercentage(aggregateMetrics.performance)}
              </p>
            </div>
            <div className="metric-card">
              <p className="text-sm text-slate-500">平均质量率</p>
              <p className="text-xl font-bold text-blue-600 mt-1">
                {formatPercentage(aggregateMetrics.quality)}
              </p>
            </div>
            <div className="metric-card">
              <p className="text-sm text-slate-500">总产量</p>
              <p className="text-xl font-bold text-slate-800 mt-1">
                {aggregateMetrics.totalOutput.toLocaleString()}
              </p>
            </div>
            <div className="metric-card">
              <p className="text-sm text-slate-500">总停机</p>
              <p className="text-xl font-bold text-red-600 mt-1">
                {aggregateMetrics.totalDowntime.toFixed(1)}h
              </p>
            </div>
          </div>
        )}

        <div>
          <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            {getLevelIcon(currentLevel)}
            {currentLevel === 'workshop'
              ? '车间列表'
              : currentLevel === 'productionLine'
              ? '产线列表'
              : '设备列表'}
          </h2>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <SkeletonCard count={6} />
            </div>
          ) : (
            <HierarchyNavigator
              data={currentData}
              level={currentLevel}
              onDrillDown={(level, node) => {
                try {
                  drillDown(level, node.id);
                } catch (e) {
                  setError(e instanceof Error ? e : new Error('下钻失败'));
                }
              }}
            />
          )}
        </div>

        {selectedEquipment && (
          <div className="metric-card">
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-200">
              <div
                className={cn(
                  'p-3 rounded-xl bg-gradient-to-br text-white',
                  getLevelGradient('equipment').from,
                  getLevelGradient('equipment').to
                )}
              >
                <Cpu className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-800">
                  {selectedEquipment.name}
                </h2>
                <p className="text-sm text-slate-500">
                  {selectedEquipment.code} · {selectedEquipment.status}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-slate-700 mb-4">24小时时间线</h3>
                <EquipmentTimeline equipment={selectedEquipment} />
              </div>

              <div className="space-y-4">
                {selectedEquipment.metrics && (
                  <>
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-slate-600">OEE</span>
                        <span className="text-lg font-bold text-industrial-600">
                          {formatPercentage(selectedEquipment.metrics.oee)}
                        </span>
                      </div>
                      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-industrial-600 rounded-full"
                          style={{
                            width: `${selectedEquipment.metrics.oee * 100}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-emerald-50 rounded-lg">
                        <p className="text-xs text-emerald-600 mb-1">可用率</p>
                        <p className="text-lg font-bold text-emerald-700">
                          {formatPercentage(selectedEquipment.metrics.availability)}
                        </p>
                      </div>
                      <div className="p-4 bg-amber-50 rounded-lg">
                        <p className="text-xs text-amber-600 mb-1">表现性</p>
                        <p className="text-lg font-bold text-amber-700">
                          {formatPercentage(selectedEquipment.metrics.performance)}
                        </p>
                      </div>
                      <div className="p-4 bg-blue-50 rounded-lg">
                        <p className="text-xs text-blue-600 mb-1">质量率</p>
                        <p className="text-lg font-bold text-blue-700">
                          {formatPercentage(selectedEquipment.metrics.quality)}
                        </p>
                      </div>
                      <div className="p-4 bg-red-50 rounded-lg">
                        <p className="text-xs text-red-600 mb-1">停机时长</p>
                        <p className="text-lg font-bold text-red-700">
                          {selectedEquipment.metrics.downtime.toFixed(1)}h
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HierarchyDrill;
