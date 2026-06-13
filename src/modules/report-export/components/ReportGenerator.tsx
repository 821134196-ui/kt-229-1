import { useState, useMemo } from 'react';
import type { ReportType, ReportSection, ReportConfig } from '../types';
import { mockEquipment } from '@/shared/mock/equipmentData';
import { industrialColors } from '@/modules/visualization/themes/industrialTheme';

interface ReportGeneratorProps {
  onGenerate: (config: ReportConfig) => void;
  isGenerating: boolean;
  progress: number;
  className?: string;
}

const reportTypeOptions: { value: ReportType; label: string; icon: string }[] = [
  { value: 'daily', label: '日报', icon: '📅' },
  { value: 'weekly', label: '周报', icon: '📊' },
  { value: 'custom', label: '自定义', icon: '⚙️' },
];

const sectionOptions: { value: ReportSection; label: string; description: string }[] = [
  { value: 'summary', label: 'OEE概览', description: '核心指标摘要' },
  { value: 'oee-trend', label: 'OEE趋势', description: '时间序列趋势图' },
  { value: 'downtime-pareto', label: '停机帕累托', description: '六大损失分析' },
  { value: 'top-reasons', label: 'Top原因', description: '停机原因排名' },
  { value: 'shift-comparison', label: '班次对比', description: '多班次数据对比' },
  { value: 'equipment-ranking', label: '设备排名', description: '设备OEE排行榜' },
];

export function ReportGenerator({
  onGenerate,
  isGenerating,
  progress,
  className = '',
}: ReportGeneratorProps) {
  const [reportType, setReportType] = useState<ReportType>('daily');
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    return date.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    return date.toISOString().split('T')[0];
  });
  const [selectedSections, setSelectedSections] = useState<ReportSection[]>([
    'summary',
    'oee-trend',
    'downtime-pareto',
    'top-reasons',
    'equipment-ranking',
  ]);
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);

  const handleSectionToggle = (section: ReportSection) => {
    setSelectedSections((prev) =>
      prev.includes(section)
        ? prev.filter((s) => s !== section)
        : [...prev, section]
    );
  };

  const handleEquipmentToggle = (equipmentId: string) => {
    setSelectedEquipment((prev) =>
      prev.includes(equipmentId)
        ? prev.filter((id) => id !== equipmentId)
        : [...prev, equipmentId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const config: ReportConfig = {
      type: reportType,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      equipmentIds: selectedEquipment.length > 0 ? selectedEquipment : undefined,
      sections: selectedSections,
    };
    onGenerate(config);
  };

  const isValid = useMemo(() => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return start <= end && selectedSections.length > 0;
  }, [startDate, endDate, selectedSections]);

  return (
    <div className={`bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 ${className}`}>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-1">
          报表生成器
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          选择报表类型和配置参数，生成专业的 OEE 分析报告
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
            报表类型
          </label>
          <div className="grid grid-cols-3 gap-3">
            {reportTypeOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setReportType(option.value);
                  if (option.value === 'weekly') {
                    const today = new Date();
                    const weekStart = new Date(today);
                    weekStart.setDate(today.getDate() - today.getDay() + 1);
                    const weekEnd = new Date(weekStart);
                    weekEnd.setDate(weekStart.getDate() + 6);
                    setStartDate(weekStart.toISOString().split('T')[0]);
                    setEndDate(weekEnd.toISOString().split('T')[0]);
                  } else if (option.value === 'daily') {
                    const yesterday = new Date();
                    yesterday.setDate(yesterday.getDate() - 1);
                    const dateStr = yesterday.toISOString().split('T')[0];
                    setStartDate(dateStr);
                    setEndDate(dateStr);
                  }
                }}
                className={`
                  p-4 rounded-xl border-2 transition-all duration-200 text-center
                  ${reportType === option.value
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }
                `}
              >
                <div className="text-2xl mb-1">{option.icon}</div>
                <div className={`text-sm font-medium ${reportType === option.value ? 'text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'}`}>
                  {option.label}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              开始日期
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              结束日期
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
            报表章节 ({selectedSections.length} 个已选)
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {sectionOptions.map((section) => (
              <button
                key={section.value}
                type="button"
                onClick={() => handleSectionToggle(section.value)}
                className={`
                  p-3 rounded-lg border text-left transition-all duration-200
                  ${selectedSections.includes(section.value)
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }
                `}
              >
                <div className={`text-sm font-medium ${selectedSections.includes(section.value) ? 'text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'}`}>
                  {section.label}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {section.description}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              设备筛选 {selectedEquipment.length > 0 && `(${selectedEquipment.length} 个已选)`}
            </label>
            <button
              type="button"
              onClick={() => setSelectedEquipment([])}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
            >
              清空选择
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-40 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
            {mockEquipment.map((equipment) => (
              <label
                key={equipment.id}
                className="flex items-center gap-2 p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedEquipment.includes(equipment.id)}
                  onChange={() => handleEquipmentToggle(equipment.id)}
                  className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-slate-700 dark:text-slate-300 truncate">
                  {equipment.name}
                </span>
              </label>
            ))}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            不选择则默认包含所有设备
          </p>
        </div>

        {isGenerating && (
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                正在生成报表...
              </span>
              <span className="text-sm text-blue-600 dark:text-blue-400">
                {progress}%
              </span>
            </div>
            <div className="w-full h-2 bg-blue-200 dark:bg-blue-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={!isValid || isGenerating}
          className={`
            w-full py-3 px-6 rounded-lg font-medium text-white transition-all duration-200
            ${isValid && !isGenerating
              ? 'bg-blue-600 hover:bg-blue-700 active:scale-[0.98]'
              : 'bg-slate-400 dark:bg-slate-600 cursor-not-allowed'
            }
          `}
        >
          {isGenerating ? '生成中...' : '生成报表'}
        </button>
      </form>

      <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
        <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
          支持的导出格式
        </h4>
        <div className="flex gap-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <span className="text-lg">📄</span>
            <span className="text-sm text-red-700 dark:text-red-300">PDF</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <span className="text-lg">📊</span>
            <span className="text-sm text-green-700 dark:text-green-300">Excel</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <span className="text-lg">📋</span>
            <span className="text-sm text-blue-700 dark:text-blue-300">CSV</span>
          </div>
        </div>
      </div>
    </div>
  );
}
