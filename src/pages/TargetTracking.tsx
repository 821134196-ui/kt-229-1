import React, { useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Target,
  TrendingUp,
  CheckCircle,
  XCircle,
  Clock,
} from 'lucide-react';
import {
  useTargetTracking,
  TargetProgressCard,
  GoalLineChart,
  ImprovementTracker,
} from '@/modules/target-tracking';
import { Button, Modal, ModalFooter } from '@/shared/components';
import { SkeletonCard } from '@/shared/components/Loading';
import { formatPercentage } from '@/shared/utils/numberUtils';
import { cn } from '@/lib/utils';
import type { OeeTarget, ImprovementRecord } from '@/modules/target-tracking';

const TargetTracking: React.FC = () => {
  const [error, setError] = useState<Error | null>(null);
  const [showTargetModal, setShowTargetModal] = useState(false);
  const [showImprovementModal, setShowImprovementModal] = useState(false);
  const [newTarget, setNewTarget] = useState<Partial<OeeTarget>>({
    name: '',
    targetValue: 85,
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });
  const [newImprovement, setNewImprovement] = useState<Partial<ImprovementRecord>>({
    description: '',
    beforeValue: 0,
    afterValue: 0,
    implementDate: new Date(),
    owner: '',
    status: 'pending',
  });

  const { targets, improvements, targetProgress, loading } = useTargetTracking();

  const handleAddTarget = () => {
    try {
      setShowTargetModal(false);
      setNewTarget({
        name: '',
        targetValue: 85,
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });
    } catch (e) {
      setError(e instanceof Error ? e : new Error('添加目标失败'));
    }
  };

  const handleAddImprovement = () => {
    try {
      setShowImprovementModal(false);
      setNewImprovement({
        description: '',
        beforeValue: 0,
        afterValue: 0,
        implementDate: new Date(),
        owner: '',
        status: 'pending',
      });
    } catch (e) {
      setError(e instanceof Error ? e : new Error('添加改善记录失败'));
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

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900 border-l-4 border-industrial-600 pl-4 py-1">
            目标追踪管理
          </h1>
          <div className="flex gap-3">
            <Button
              onClick={() => setShowImprovementModal(true)}
              variant="secondary"
            >
              <Plus className="w-4 h-4 mr-2" />
              添加改善记录
            </Button>
            <Button onClick={() => setShowTargetModal(true)}>
              <Plus className="w-4 h-4 mr-2" />
              添加目标
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <SkeletonCard count={3} />
          ) : targets.length === 0 ? (
            <div className="lg:col-span-3 text-center py-12 text-slate-500">
              <Target className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">暂无目标设置</p>
              <p className="text-sm mt-1">点击上方按钮添加新目标</p>
            </div>
          ) : (
            targets.map((target) => (
              <TargetProgressCard
                key={target.id}
                target={target}
                progress={targetProgress.find((p) => p.targetId === target.id)}
              />
            ))
          )}
        </div>

        <div className="metric-card">
          <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3">
            目标趋势线
          </h2>
          {loading ? (
            <div className="h-80 bg-slate-100 rounded animate-pulse" />
          ) : (
            targets.length > 0 ? (
              <GoalLineChart data={[]} target={targets[0]} height={320} />
            ) : (
              <div className="text-center py-8 text-slate-500">暂无目标数据</div>
            )
          )}
        </div>

        <div className="metric-card">
          <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-200 pb-3">
            改善追踪器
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
            <ImprovementTracker records={improvements} onAddRecord={() => {}} />
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="metric-card">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">目标总数</p>
                <p className="text-2xl font-bold text-slate-900">{targets.length}</p>
              </div>
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-100 rounded-xl">
                <CheckCircle className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">达成目标</p>
                <p className="text-2xl font-bold text-emerald-600">
                  {targetProgress.filter((p) => p.progress >= 100).length}
                </p>
              </div>
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-amber-100 rounded-xl">
                <TrendingUp className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">进行中</p>
                <p className="text-2xl font-bold text-amber-600">
                  {targetProgress.filter((p) => p.progress > 0 && p.progress < 100).length}
                </p>
              </div>
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-red-100 rounded-xl">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">未达标</p>
                <p className="text-2xl font-bold text-red-600">
                  {targetProgress.filter((p) => p.progress === 0).length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={showTargetModal}
        onClose={() => setShowTargetModal(false)}
        title="添加新目标"
        footer={<ModalFooter onCancel={() => setShowTargetModal(false)} onConfirm={handleAddTarget} cancelText="取消" confirmText="确认添加" />}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              目标名称
            </label>
            <input
              type="text"
              value={newTarget.name || ''}
              onChange={(e) =>
                setNewTarget({ ...newTarget, name: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-industrial-500"
              placeholder="例如：Q3 OEE 提升目标"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              目标值 (%)
            </label>
            <input
              type="number"
              value={newTarget.targetValue || 85}
              onChange={(e) =>
                setNewTarget({
                  ...newTarget,
                  targetValue: Number(e.target.value),
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-industrial-500"
              min="0"
              max="100"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                开始日期
              </label>
              <input
                type="date"
                value={new Date(newTarget.startDate || new Date())
                  .toISOString()
                  .split('T')[0]}
                onChange={(e) =>
                  setNewTarget({
                    ...newTarget,
                    startDate: new Date(e.target.value),
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-industrial-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                结束日期
              </label>
              <input
                type="date"
                value={new Date(newTarget.endDate || new Date())
                  .toISOString()
                  .split('T')[0]}
                onChange={(e) =>
                  setNewTarget({
                    ...newTarget,
                    endDate: new Date(e.target.value),
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-industrial-500"
              />
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showImprovementModal}
        onClose={() => setShowImprovementModal(false)}
        title="添加改善记录"
        footer={<ModalFooter onCancel={() => setShowImprovementModal(false)} onConfirm={handleAddImprovement} cancelText="取消" confirmText="确认添加" />}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              改善描述
            </label>
            <textarea
              value={newImprovement.description || ''}
              onChange={(e) =>
                setNewImprovement({
                  ...newImprovement,
                  description: e.target.value,
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-industrial-500"
              rows={3}
              placeholder="描述改善措施和预期效果"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                改善前 (%)
              </label>
              <input
                type="number"
                value={newImprovement.beforeValue || 0}
                onChange={(e) =>
                  setNewImprovement({
                    ...newImprovement,
                    beforeValue: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-industrial-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                改善后 (%)
              </label>
              <input
                type="number"
                value={newImprovement.afterValue || 0}
                onChange={(e) =>
                  setNewImprovement({
                    ...newImprovement,
                    afterValue: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-industrial-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              负责人
            </label>
            <input
              type="text"
              value={newImprovement.owner || ''}
              onChange={(e) =>
                setNewImprovement({ ...newImprovement, owner: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-industrial-500"
              placeholder="负责人姓名"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              实施日期
            </label>
            <input
              type="date"
              value={new Date(newImprovement.implementDate || new Date())
                .toISOString()
                .split('T')[0]}
              onChange={(e) =>
                setNewImprovement({
                  ...newImprovement,
                  implementDate: new Date(e.target.value),
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-industrial-500"
            />
          </div>
          {newImprovement.beforeValue && newImprovement.afterValue && (
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-sm text-slate-600">
                预计提升:{' '}
                <span className="font-bold text-emerald-600">
                  {formatPercentage(
                    (newImprovement.afterValue - newImprovement.beforeValue) / 100
                  )}
                </span>
              </p>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default TargetTracking;
