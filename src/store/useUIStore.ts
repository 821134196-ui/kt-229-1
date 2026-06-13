import { create } from 'zustand';
import type { TimePeriod } from '@/shared/types/oee';

interface UIState {
  sidebarCollapsed: boolean;
  selectedTimeRange: TimePeriod;
  selectedEquipmentIds: string[];
  selectedShift: 'all' | 'morning' | 'afternoon' | 'night';
  loading: boolean;

  toggleSidebar: () => void;
  setTimeRange: (range: TimePeriod) => void;
  setSelectedEquipment: (ids: string[]) => void;
  setSelectedShift: (shift: 'all' | 'morning' | 'afternoon' | 'night') => void;
  setLoading: (loading: boolean) => void;
}

const getDefaultTimeRange = (): TimePeriod => {
  const now = new Date();
  const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
  return {
    start: twoWeeksAgo,
    end: now,
    granularity: 'day',
  };
};

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed: false,
  selectedTimeRange: getDefaultTimeRange(),
  selectedEquipmentIds: [],
  selectedShift: 'all',
  loading: false,

  toggleSidebar: () => {
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }));
  },

  setTimeRange: (range) => {
    set({ selectedTimeRange: range });
  },

  setSelectedEquipment: (ids) => {
    set({ selectedEquipmentIds: ids });
  },

  setSelectedShift: (shift) => {
    set({ selectedShift: shift });
  },

  setLoading: (loading) => {
    set({ loading });
  },
}));
