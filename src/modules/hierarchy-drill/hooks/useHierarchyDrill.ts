import { useMemo, useCallback } from 'react';
import { useHierarchyStore } from '@/store/useHierarchyStore';
import { useDataStore } from '@/store/useDataStore';
import type { HierarchyNode, HierarchyLevel, UseHierarchyDrillResult } from '../types';
import { HierarchyDataProvider } from '../core/HierarchyDataProvider';

export function useHierarchyDrill(): UseHierarchyDrillResult {
  const {
    currentLevel,
    selectedWorkshopId,
    selectedProductionLineId,
    selectedEquipmentId,
    drillDown: storeDrillDown,
    drillUp: storeDrillUp,
    reset: storeReset,
    getBreadcrumb,
  } = useHierarchyStore();

  const { isLoaded, getWorkshopById, getProductionLineById, getEquipmentById } = useDataStore();

  const dataProvider = useMemo(() => new HierarchyDataProvider(), []);

  const selectedWorkshop = useMemo((): HierarchyNode | null => {
    if (!selectedWorkshopId) return null;
    const workshop = getWorkshopById(selectedWorkshopId);
    if (!workshop) return null;
    return {
      id: workshop.id,
      name: workshop.name,
      type: 'workshop',
      metrics: dataProvider.calculateNodeMetrics(workshop.id, 'workshop'),
    };
  }, [selectedWorkshopId, getWorkshopById, dataProvider]);

  const selectedProductionLine = useMemo((): HierarchyNode | null => {
    if (!selectedProductionLineId) return null;
    const line = getProductionLineById(selectedProductionLineId);
    if (!line) return null;
    return {
      id: line.id,
      name: line.name,
      type: 'productionLine',
      parentId: line.workshopId,
      metrics: dataProvider.calculateNodeMetrics(line.id, 'productionLine'),
    };
  }, [selectedProductionLineId, getProductionLineById, dataProvider]);

  const selectedEquipment = useMemo((): HierarchyNode | null => {
    if (!selectedEquipmentId) return null;
    const eq = getEquipmentById(selectedEquipmentId);
    if (!eq) return null;
    return {
      id: eq.id,
      name: eq.name,
      type: 'equipment',
      parentId: eq.productionLineId,
      status: eq.status,
      code: eq.code,
      metrics: dataProvider.calculateNodeMetrics(eq.id, 'equipment'),
    };
  }, [selectedEquipmentId, getEquipmentById, dataProvider]);

  const currentData = useMemo((): HierarchyNode[] => {
    if (!isLoaded) return [];

    if (currentLevel === 'workshop') {
      return dataProvider.getWorkshops();
    } else if (currentLevel === 'productionLine' && selectedWorkshopId) {
      return dataProvider.getProductionLines(selectedWorkshopId);
    } else if (currentLevel === 'equipment' && selectedProductionLineId) {
      return dataProvider.getEquipment(selectedProductionLineId);
    }

    return [];
  }, [currentLevel, selectedWorkshopId, selectedProductionLineId, isLoaded, dataProvider]);

  const breadcrumb = useMemo(() => {
    const storeBreadcrumb = getBreadcrumb();
    return storeBreadcrumb.map((item) => {
      if (item.id && item.level !== 'workshop') {
        if (item.level === 'productionLine') {
          const workshop = getWorkshopById(item.id);
          if (workshop) {
            return { ...item, label: workshop.name };
          }
        } else if (item.level === 'equipment') {
          const line = getProductionLineById(item.id);
          if (line) {
            return { ...item, label: line.name };
          }
          const eq = getEquipmentById(item.id);
          if (eq) {
            return { ...item, label: eq.name };
          }
        }
      }
      return item;
    });
  }, [getBreadcrumb, getWorkshopById, getProductionLineById, getEquipmentById]);

  const drillDown = useCallback(
    (level: HierarchyLevel, id: string) => {
      storeDrillDown(level, id);
    },
    [storeDrillDown]
  );

  const drillUp = useCallback(() => {
    storeDrillUp();
  }, [storeDrillUp]);

  const reset = useCallback(() => {
    storeReset();
  }, [storeReset]);

  return {
    currentLevel,
    selectedWorkshop,
    selectedProductionLine,
    selectedEquipment,
    breadcrumb,
    currentData,
    drillDown,
    drillUp,
    reset,
    loading: !isLoaded,
  };
}
