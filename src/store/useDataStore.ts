import { create } from 'zustand';
import type { Equipment, Workshop, ProductionLine, Operator } from '@/shared/types/equipment';
import type { ProductionRecord, DowntimeRecord } from '@/shared/types/production';
import type { TimePeriod } from '@/shared/types/oee';
import { mockWorkshops, mockProductionLines, mockEquipment, mockProductionRecords, mockDowntimeRecords, mockOperators } from '@/shared/mock';

interface DataState {
  equipment: Equipment[];
  productionRecords: ProductionRecord[];
  downtimeRecords: DowntimeRecord[];
  workshops: Workshop[];
  productionLines: ProductionLine[];
  operators: Operator[];
  isLoaded: boolean;

  addEquipment: (equipment: Equipment) => void;
  addProductionRecords: (records: ProductionRecord[]) => void;
  addDowntimeRecords: (records: DowntimeRecord[]) => void;
  loadMockData: () => void;
  clearData: () => void;

  getEquipmentById: (id: string) => Equipment | undefined;
  getProductionLineById: (id: string) => ProductionLine | undefined;
  getWorkshopById: (id: string) => Workshop | undefined;
  getRecordsByPeriod: (period: TimePeriod) => ProductionRecord[];
  getRecordsByEquipment: (equipmentId: string) => ProductionRecord[];
  getDowntimeByPeriod: (period: TimePeriod) => DowntimeRecord[];
  getDowntimeByEquipment: (equipmentId: string) => DowntimeRecord[];
  getOperatorById: (id: string) => Operator | undefined;
}

export const useDataStore = create<DataState>((set, get) => ({
  equipment: [],
  productionRecords: [],
  downtimeRecords: [],
  workshops: [],
  productionLines: [],
  operators: [],
  isLoaded: false,

  addEquipment: (equipment) => {
    set((state) => ({
      equipment: [...state.equipment, equipment],
    }));
  },

  addProductionRecords: (records) => {
    set((state) => ({
      productionRecords: [...state.productionRecords, ...records],
    }));
  },

  addDowntimeRecords: (records) => {
    set((state) => ({
      downtimeRecords: [...state.downtimeRecords, ...records],
    }));
  },

  loadMockData: () => {
    set({
      equipment: mockEquipment,
      productionRecords: mockProductionRecords,
      downtimeRecords: mockDowntimeRecords,
      workshops: mockWorkshops,
      productionLines: mockProductionLines,
      operators: mockOperators,
      isLoaded: true,
    });
  },

  clearData: () => {
    set({
      equipment: [],
      productionRecords: [],
      downtimeRecords: [],
      workshops: [],
      productionLines: [],
      operators: [],
      isLoaded: false,
    });
  },

  getEquipmentById: (id) => {
    return get().equipment.find((e) => e.id === id);
  },

  getProductionLineById: (id) => {
    return get().productionLines.find((l) => l.id === id);
  },

  getWorkshopById: (id) => {
    return get().workshops.find((w) => w.id === id);
  },

  getRecordsByPeriod: (period) => {
    const { start, end } = period;
    return get().productionRecords.filter(
      (r) => r.timestamp >= start && r.timestamp <= end
    );
  },

  getRecordsByEquipment: (equipmentId) => {
    return get().productionRecords.filter((r) => r.equipmentId === equipmentId);
  },

  getDowntimeByPeriod: (period) => {
    const { start, end } = period;
    return get().downtimeRecords.filter(
      (r) => r.startTime >= start && r.endTime <= end
    );
  },

  getDowntimeByEquipment: (equipmentId) => {
    return get().downtimeRecords.filter((r) => r.equipmentId === equipmentId);
  },

  getOperatorById: (id) => {
    return get().operators.find((o) => o.id === id);
  },
}));
