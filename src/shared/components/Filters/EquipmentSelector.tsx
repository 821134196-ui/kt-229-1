import React, { useState, useMemo, useEffect } from 'react';
import { ChevronDown, ChevronRight, Search, Check, Factory } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDataStore } from '@/store/useDataStore';
import type { Workshop as StoreWorkshop, ProductionLine as StoreProductionLine, Equipment as StoreEquipment } from '@/shared/types/equipment';

interface Equipment {
  id: string;
  name: string;
  code: string;
  type?: string;
}

interface ProductionLine {
  id: string;
  name: string;
  equipment: Equipment[];
}

interface Workshop {
  id: string;
  name: string;
  lines: ProductionLine[];
}

interface EquipmentSelectorProps {
  data?: Workshop[];
  selectedIds?: string[];
  value?: string[];
  onChange?: (selectedIds: string[]) => void;
  placeholder?: string;
  className?: string;
}

function transformStoreData(
  workshops: StoreWorkshop[],
  lines: StoreProductionLine[],
  equipment: StoreEquipment[]
): Workshop[] {
  return workshops.map((ws) => ({
    id: ws.id,
    name: ws.name,
    lines: lines
      .filter((l) => l.workshopId === ws.id)
      .map((l) => ({
        id: l.id,
        name: l.name,
        equipment: equipment
          .filter((e) => e.productionLineId === l.id)
          .map((e) => ({
            id: e.id,
            name: e.name,
            code: e.code,
          })),
      })),
  }));
}

export const EquipmentSelector: React.FC<EquipmentSelectorProps> = ({
  data: propData,
  selectedIds = [],
  value,
  onChange,
  placeholder = '选择设备',
  className,
}) => {
  const storeWorkshops = useDataStore((s) => s.workshops);
  const storeLines = useDataStore((s) => s.productionLines);
  const storeEquipment = useDataStore((s) => s.equipment);
  const isLoaded = useDataStore((s) => s.isLoaded);

  const internalData = useMemo(() => {
    if (propData && propData.length > 0) return propData;
    if (isLoaded) {
      return transformStoreData(storeWorkshops, storeLines, storeEquipment);
    }
    return [];
  }, [propData, isLoaded, storeWorkshops, storeLines, storeEquipment]);

  const data = internalData;
  const actualSelectedIds = value ?? selectedIds;
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedWorkshops, setExpandedWorkshops] = useState<string[]>(
    data.length > 0 ? data.map((w) => w.id) : []
  );
  const [expandedLines, setExpandedLines] = useState<string[]>(
    data.length > 0 ? data.flatMap((w) => w.lines.map((l) => l.id)) : []
  );

  useEffect(() => {
    if (data.length > 0 && expandedWorkshops.length === 0) {
      setExpandedWorkshops(data.map((w) => w.id));
      setExpandedLines(data.flatMap((w) => w.lines.map((l) => l.id)));
    }
  }, [data, expandedWorkshops.length]);

  const allEquipmentIds = useMemo(() => {
    return data.flatMap((w) => w.lines.flatMap((l) => l.equipment.map((e) => e.id)));
  }, [data]);

  const filteredData = useMemo(() => {
    if (!searchQuery) return data;
    const query = searchQuery.toLowerCase();
    return data
      .map((workshop) => ({
        ...workshop,
        lines: workshop.lines
          .map((line) => ({
            ...line,
            equipment: line.equipment.filter(
              (eq) =>
                eq.name.toLowerCase().includes(query) ||
                eq.code.toLowerCase().includes(query)
            ),
          }))
          .filter((line) => line.equipment.length > 0),
      }))
      .filter((workshop) => workshop.lines.length > 0);
  }, [data, searchQuery]);

  const toggleWorkshop = (workshopId: string) => {
    setExpandedWorkshops((prev) =>
      prev.includes(workshopId)
        ? prev.filter((id) => id !== workshopId)
        : [...prev, workshopId]
    );
  };

  const toggleLine = (lineId: string) => {
    setExpandedLines((prev) =>
      prev.includes(lineId)
        ? prev.filter((id) => id !== lineId)
        : [...prev, lineId]
    );
  };

  const toggleEquipment = (equipmentId: string) => {
    const newSelected = actualSelectedIds.includes(equipmentId)
      ? actualSelectedIds.filter((id) => id !== equipmentId)
      : [...actualSelectedIds, equipmentId];
    onChange?.(newSelected);
  };

  const toggleLineEquipment = (line: ProductionLine) => {
    const lineEquipmentIds = line.equipment.map((e) => e.id);
    const allSelected = lineEquipmentIds.every((id) => actualSelectedIds.includes(id));
    const newSelected = allSelected
      ? actualSelectedIds.filter((id) => !lineEquipmentIds.includes(id))
      : [...new Set([...actualSelectedIds, ...lineEquipmentIds])];
    onChange?.(newSelected);
  };

  const selectAll = () => {
    onChange?.(allEquipmentIds);
  };

  const clearAll = () => {
    onChange?.([]);
  };

  const isLineAllSelected = (line: ProductionLine) => {
    return line.equipment.every((e) => actualSelectedIds.includes(e.id));
  };

  const isLinePartialSelected = (line: ProductionLine) => {
    const selectedCount = line.equipment.filter((e) => actualSelectedIds.includes(e.id)).length;
    return selectedCount > 0 && selectedCount < line.equipment.length;
  };

  const displayText =
    actualSelectedIds.length > 0
      ? `已选择 ${actualSelectedIds.length} 台设备`
      : placeholder;

  return (
    <div className={cn('relative', className)}>
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          'flex items-center justify-between w-full px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors',
          actualSelectedIds.length > 0 ? 'text-slate-900' : 'text-slate-500'
        )}
      >
        <span className="text-sm font-medium">{displayText}</span>
        <ChevronDown size={16} className="text-slate-400" />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-96 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden animate-fade-in">
          <div className="p-4 border-b border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-slate-800">选择设备</h4>
              <div className="flex items-center gap-2">
                <button
                  onClick={selectAll}
                  className="text-xs text-industrial-600 hover:text-industrial-800 font-medium"
                >
                  全选
                </button>
                <span className="text-slate-300">|</span>
                <button
                  onClick={clearAll}
                  className="text-xs text-slate-500 hover:text-slate-700 font-medium"
                >
                  取消
                </button>
              </div>
            </div>
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索设备名称或编号..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-industrial-500"
              />
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto scrollbar-thin">
            {filteredData.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <Factory size={40} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">未找到匹配的设备</p>
              </div>
            ) : (
              filteredData.map((workshop) => (
                <div key={workshop.id} className="border-b border-slate-100 last:border-b-0">
                  <button
                    onClick={() => toggleWorkshop(workshop.id)}
                    className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-slate-50 transition-colors"
                  >
                    {expandedWorkshops.includes(workshop.id) ? (
                      <ChevronDown size={16} className="text-slate-400" />
                    ) : (
                      <ChevronRight size={16} className="text-slate-400" />
                    )}
                    <Factory size={18} className="text-industrial-600" />
                    <span className="font-medium text-slate-800">{workshop.name}</span>
                    <span className="text-xs text-slate-400 ml-auto">
                      {workshop.lines.length} 条产线
                    </span>
                  </button>

                  {expandedWorkshops.includes(workshop.id) && (
                    <div className="bg-slate-50/50">
                      {workshop.lines.map((line) => (
                        <div key={line.id} className="ml-4 border-l-2 border-slate-200">
                          <button
                            onClick={() => toggleLine(line.id)}
                            className="w-full flex items-center gap-2 px-4 py-2 hover:bg-slate-50 transition-colors"
                          >
                            {expandedLines.includes(line.id) ? (
                              <ChevronDown size={14} className="text-slate-400" />
                            ) : (
                              <ChevronRight size={14} className="text-slate-400" />
                            )}
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleLineEquipment(line);
                              }}
                              className={cn(
                                'w-4 h-4 border rounded flex items-center justify-center cursor-pointer transition-colors',
                                isLineAllSelected(line)
                                  ? 'bg-industrial-600 border-industrial-600'
                                  : isLinePartialSelected(line)
                                  ? 'bg-industrial-200 border-industrial-400'
                                  : 'border-slate-300 hover:border-industrial-400'
                              )}
                            >
                              {isLineAllSelected(line) && (
                                <Check size={12} className="text-white" />
                              )}
                              {isLinePartialSelected(line) && (
                                <div className="w-2 h-0.5 bg-industrial-600 rounded-full" />
                              )}
                            </div>
                            <span className="text-sm font-medium text-slate-700">
                              {line.name}
                            </span>
                            <span className="text-xs text-slate-400 ml-auto">
                              {line.equipment.filter((e) => actualSelectedIds.includes(e.id)).length}/
                              {line.equipment.length}
                            </span>
                          </button>

                          {expandedLines.includes(line.id) && (
                            <div className="ml-8 pl-4 border-l-2 border-slate-200">
                              {line.equipment.map((equipment) => (
                                <button
                                  key={equipment.id}
                                  onClick={() => toggleEquipment(equipment.id)}
                                  className="w-full flex items-center gap-3 px-4 py-1.5 hover:bg-slate-100 transition-colors"
                                >
                                  <div
                                    className={cn(
                                      'w-4 h-4 border rounded flex items-center justify-center transition-colors',
                                      actualSelectedIds.includes(equipment.id)
                                        ? 'bg-industrial-600 border-industrial-600'
                                        : 'border-slate-300 hover:border-industrial-400'
                                    )}
                                  >
                                    {actualSelectedIds.includes(equipment.id) && (
                                      <Check size={12} className="text-white" />
                                    )}
                                  </div>
                                  <span className="text-sm text-slate-700">
                                    {equipment.name}
                                  </span>
                                  <span className="text-xs text-slate-400 font-mono ml-auto">
                                    {equipment.code}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-t border-slate-200">
            <span className="text-sm text-slate-500">
              已选择 <span className="font-semibold text-industrial-600">{actualSelectedIds.length}</span>{' '}
              / {allEquipmentIds.length} 台设备
            </span>
            <button
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-1.5 px-4 py-2 bg-industrial-700 text-white rounded-lg hover:bg-industrial-800 text-sm font-medium transition-colors"
            >
              <Check size={14} />
              确定
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
