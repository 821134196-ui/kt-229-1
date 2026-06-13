import React, { useState, useMemo } from 'react';
import { Database, Settings, PlayCircle, CheckCircle, AlertCircle } from 'lucide-react';
import { mockEquipment } from '../../../shared/mock/equipmentData';
import type { DataIngestionResult } from '../types';

interface MesStubSimulatorProps {
  onGenerate: (days: number, equipmentIds: string[]) => Promise<DataIngestionResult>;
  isGenerating?: boolean;
  lastResult?: DataIngestionResult | null;
}

export const MesStubSimulator: React.FC<MesStubSimulatorProps> = ({
  onGenerate,
  isGenerating = false,
  lastResult = null,
}) => {
  const [days, setDays] = useState(7);
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>(
    mockEquipment.map((eq) => eq.id)
  );

  const handleEquipmentToggle = (equipmentId: string) => {
    setSelectedEquipment((prev) =>
      prev.includes(equipmentId)
        ? prev.filter((id) => id !== equipmentId)
        : [...prev, equipmentId]
    );
  };

  const selectAll = () => {
    setSelectedEquipment(mockEquipment.map((eq) => eq.id));
  };

  const clearAll = () => {
    setSelectedEquipment([]);
  };

  const handleGenerate = async () => {
    if (selectedEquipment.length === 0) return;
    await onGenerate(days, selectedEquipment);
  };

  const estimatedRecordCount = useMemo(() => {
    const productionPerDayPerEquipment = 3;
    const downtimePerDayPerEquipment = 3.5;
    return Math.round(
      selectedEquipment.length * days * (productionPerDayPerEquipment + downtimePerDayPerEquipment)
    );
  }, [selectedEquipment.length, days]);

  const equipmentByWorkshop = useMemo(() => {
    const grouped: Record<string, typeof mockEquipment> = {};
    mockEquipment.forEach((eq) => {
      if (!grouped[eq.workshopId]) {
        grouped[eq.workshopId] = [];
      }
      grouped[eq.workshopId].push(eq);
    });
    return grouped;
  }, []);

  const workshopNames: Record<string, string> = {
    'ws-001': '冲压车间',
    'ws-002': '装配车间',
  };

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <Database className="w-5 h-5 text-amber-400" />
        MES Stub 数据模拟器
      </h3>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
            <Settings className="w-4 h-4" />
            生成天数: <span className="text-blue-400 font-bold">{days}</span> 天
          </label>
          <input
            type="range"
            min="1"
            max="30"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>1 天</span>
            <span>15 天</span>
            <span>30 天</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-slate-300">
              选择设备 ({selectedEquipment.length}/{mockEquipment.length})
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={selectAll}
                className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
              >
                全选
              </button>
              <span className="text-slate-600">|</span>
              <button
                type="button"
                onClick={clearAll}
                className="text-xs text-slate-400 hover:text-slate-300 transition-colors"
              >
                清空
              </button>
            </div>
          </div>

          <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
            {Object.entries(equipmentByWorkshop).map(([workshopId, equipmentList]) => (
              <div key={workshopId} className="space-y-2">
                <h4 className="text-sm font-medium text-slate-400">
                  {workshopNames[workshopId] || workshopId}
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {equipmentList.map((equipment) => (
                    <label
                      key={equipment.id}
                      className={`flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors ${
                        selectedEquipment.includes(equipment.id)
                          ? 'bg-blue-900/30 border border-blue-600'
                          : 'bg-slate-900/50 border border-slate-700 hover:border-slate-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedEquipment.includes(equipment.id)}
                        onChange={() => handleEquipmentToggle(equipment.id)}
                        className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-blue-500 focus:ring-blue-500 focus:ring-offset-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-white truncate">{equipment.name}</div>
                        <div className="text-xs text-slate-500">{equipment.code}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 bg-slate-900/50 rounded-md border border-slate-700">
          <div className="text-sm text-slate-400">
            预计生成记录数:
            <span className="text-amber-400 font-bold ml-2">
              {estimatedRecordCount.toLocaleString()} 条
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            包含生产记录和停机记录
          </div>
        </div>

        {lastResult && (
          <div
            className={`p-4 rounded-lg border ${
              lastResult.success
                ? 'bg-green-900/30 border-green-700'
                : 'bg-red-900/30 border-red-700'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              {lastResult.success ? (
                <CheckCircle className="w-5 h-5 text-green-400" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-400" />
              )}
              <span
                className={`font-medium ${
                  lastResult.success ? 'text-green-300' : 'text-red-300'
                }`}
              >
                {lastResult.success ? '生成成功' : '生成失败'}
              </span>
            </div>
            <div className="text-sm text-slate-300">
              导入记录数: {lastResult.recordsImported}
            </div>
            {lastResult.errors.length > 0 && (
              <div className="text-sm text-red-300">
                错误数: {lastResult.errors.length}
              </div>
            )}
            {lastResult.warnings.length > 0 && (
              <div className="text-sm text-amber-300 mt-1">
                {lastResult.warnings.map((w, i) => (
                  <div key={i}>• {w}</div>
                ))}
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating || selectedEquipment.length === 0}
          className="w-full px-4 py-3 bg-amber-600 text-white rounded-md font-medium hover:bg-amber-700 disabled:bg-slate-600 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          {isGenerating ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              生成中...
            </>
          ) : (
            <>
              <PlayCircle className="w-5 h-5" />
              生成模拟数据
            </>
          )}
        </button>

        <div className="p-3 bg-slate-900/50 rounded-md border border-slate-700">
          <h4 className="text-sm font-medium text-slate-300 mb-2">数据说明</h4>
          <ul className="text-xs text-slate-400 space-y-1">
            <li>• 每台设备每天生成 3 班生产记录</li>
            <li>• 每台设备每天生成 2-5 条随机停机记录</li>
            <li>• 数据包含真实的设备、操作员和停机原因</li>
            <li>• 时间分布符合实际生产场景</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default MesStubSimulator;
