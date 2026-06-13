import { create } from 'zustand';

type HierarchyLevel = 'workshop' | 'productionLine' | 'equipment';

interface HierarchyState {
  currentLevel: HierarchyLevel;
  selectedWorkshopId: string | null;
  selectedProductionLineId: string | null;
  selectedEquipmentId: string | null;

  setSelectedWorkshop: (id: string | null) => void;
  setSelectedProductionLine: (id: string | null) => void;
  setSelectedEquipment: (id: string | null) => void;
  drillDown: (level: HierarchyLevel, id: string) => void;
  drillUp: () => void;
  reset: () => void;
  getBreadcrumb: () => Array<{ level: HierarchyLevel; id: string | null; label: string }>;
}

export const useHierarchyStore = create<HierarchyState>((set, get) => ({
  currentLevel: 'workshop',
  selectedWorkshopId: null,
  selectedProductionLineId: null,
  selectedEquipmentId: null,

  setSelectedWorkshop: (id) => {
    set({ selectedWorkshopId: id });
  },

  setSelectedProductionLine: (id) => {
    set({ selectedProductionLineId: id });
  },

  setSelectedEquipment: (id) => {
    set({ selectedEquipmentId: id });
  },

  drillDown: (level, id) => {
    if (level === 'workshop') {
      set({
        currentLevel: 'productionLine',
        selectedWorkshopId: id,
        selectedProductionLineId: null,
        selectedEquipmentId: null,
      });
    } else if (level === 'productionLine') {
      set({
        currentLevel: 'equipment',
        selectedProductionLineId: id,
        selectedEquipmentId: null,
      });
    } else if (level === 'equipment') {
      set({
        currentLevel: 'equipment',
        selectedEquipmentId: id,
      });
    }
  },

  drillUp: () => {
    const { currentLevel } = get();
    if (currentLevel === 'equipment') {
      set({
        currentLevel: 'productionLine',
        selectedEquipmentId: null,
      });
    } else if (currentLevel === 'productionLine') {
      set({
        currentLevel: 'workshop',
        selectedProductionLineId: null,
        selectedEquipmentId: null,
      });
    }
  },

  reset: () => {
    set({
      currentLevel: 'workshop',
      selectedWorkshopId: null,
      selectedProductionLineId: null,
      selectedEquipmentId: null,
    });
  },

  getBreadcrumb: () => {
    const { selectedWorkshopId, selectedProductionLineId, selectedEquipmentId } = get();
    const breadcrumb: Array<{ level: HierarchyLevel; id: string | null; label: string }> = [
      { level: 'workshop', id: null, label: '全部车间' },
    ];

    if (selectedWorkshopId) {
      breadcrumb.push({ level: 'productionLine', id: selectedWorkshopId, label: '车间详情' });
    }
    if (selectedProductionLineId) {
      breadcrumb.push({ level: 'equipment', id: selectedProductionLineId, label: '产线详情' });
    }
    if (selectedEquipmentId) {
      breadcrumb.push({ level: 'equipment', id: selectedEquipmentId, label: '设备详情' });
    }

    return breadcrumb;
  },
}));
