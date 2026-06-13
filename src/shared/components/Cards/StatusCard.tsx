import React from 'react';
import { Play, Pause, Settings, AlertCircle, Clock, Package } from 'lucide-react';
import { cn } from '@/lib/utils';

type EquipmentStatus = 'running' | 'stopped' | 'idle' | 'maintenance';

interface StatusCardProps {
  equipmentName: string;
  equipmentCode: string;
  status: EquipmentStatus;
  runDuration: string;
  todayOutput: number;
  targetOutput?: number;
  onQuickAction?: (action: string) => void;
  className?: string;
}

const statusConfig: Record<
  EquipmentStatus,
  { label: string; bgClass: string; textClass: string; dotClass: string }
> = {
  running: {
    label: '运行中',
    bgClass: 'bg-emerald-50 border-emerald-200',
    textClass: 'text-emerald-700',
    dotClass: 'bg-emerald-500',
  },
  stopped: {
    label: '停机',
    bgClass: 'bg-red-50 border-red-200',
    textClass: 'text-red-700',
    dotClass: 'bg-red-500',
  },
  idle: {
    label: '待机',
    bgClass: 'bg-amber-50 border-amber-200',
    textClass: 'text-amber-700',
    dotClass: 'bg-amber-500',
  },
  maintenance: {
    label: '维护中',
    bgClass: 'bg-violet-50 border-violet-200',
    textClass: 'text-violet-700',
    dotClass: 'bg-violet-500',
  },
};

export const StatusCard: React.FC<StatusCardProps> = ({
  equipmentName,
  equipmentCode,
  status,
  runDuration,
  todayOutput,
  targetOutput,
  onQuickAction,
  className,
}) => {
  const config = statusConfig[status];
  const outputProgress = targetOutput
    ? Math.min((todayOutput / targetOutput) * 100, 100)
    : null;

  return (
    <div className={cn('industrial-card p-5', className)}>
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-slate-900">{equipmentName}</h3>
          <p className="text-sm text-slate-500 font-mono">{equipmentCode}</p>
        </div>
        <span
          className={cn(
            'status-badge border',
            config.bgClass,
            config.textClass
          )}
        >
          <span className={cn('w-2 h-2 rounded-full', config.dotClass)} />
          {config.label}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <div className="bg-slate-50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-slate-500 mb-1">
            <Clock size={14} />
            <span className="text-xs">运行时长</span>
          </div>
          <p className="text-lg font-semibold text-slate-900 font-mono-numeric">
            {runDuration}
          </p>
        </div>
        <div className="bg-slate-50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-slate-500 mb-1">
            <Package size={14} />
            <span className="text-xs">今日产量</span>
          </div>
          <p className="text-lg font-semibold text-slate-900 font-mono-numeric">
            {todayOutput.toLocaleString()}
            {targetOutput && (
              <span className="text-sm font-normal text-slate-500">
                {' '}
                / {targetOutput.toLocaleString()}
              </span>
            )}
          </p>
        </div>
      </div>

      {outputProgress !== null && (
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-slate-500">产量完成率</span>
            <span className="text-xs font-medium text-slate-700 font-mono-numeric">
              {outputProgress.toFixed(1)}%
            </span>
          </div>
          <div className="progress-bar">
            <div
              className={cn(
                'progress-bar-fill',
                outputProgress >= 90
                  ? 'bg-emerald-500'
                  : outputProgress >= 70
                  ? 'bg-amber-500'
                  : 'bg-red-500'
              )}
              style={{ width: `${outputProgress}%` }}
            />
          </div>
        </div>
      )}

      <div className="mt-5 flex items-center gap-2">
        <button
          onClick={() => onQuickAction?.('start')}
          disabled={status === 'running'}
          className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Play size={16} />
          启动
        </button>
        <button
          onClick={() => onQuickAction?.('pause')}
          disabled={status !== 'running'}
          className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Pause size={16} />
          暂停
        </button>
        <button
          onClick={() => onQuickAction?.('maintenance')}
          className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 transition-colors"
        >
          <Settings size={18} />
        </button>
        <button
          onClick={() => onQuickAction?.('alert')}
          className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 transition-colors"
        >
          <AlertCircle size={18} />
        </button>
      </div>
    </div>
  );
};
