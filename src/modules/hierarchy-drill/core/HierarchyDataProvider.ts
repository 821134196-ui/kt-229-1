import type { Workshop, ProductionLine, Equipment } from '@/shared/types/equipment';
import type { HierarchyNode, HierarchyLevel, HierarchyNodeMetrics } from '../types';
import { useDataStore } from '@/store/useDataStore';
import { OeeCalculator } from '@/modules/oee-engine/core/OeeCalculator';
import { registry } from '@/modules/oee-engine/losses';

export class HierarchyDataProvider {
  private calculator: OeeCalculator;

  constructor() {
    this.calculator = new OeeCalculator(registry);
  }

  getWorkshopTree(): HierarchyNode[] {
    const { workshops, productionLines, equipment } = useDataStore.getState();

    return workshops.map((workshop) => {
      const workshopLines = productionLines.filter((line) => line.workshopId === workshop.id);
      const children = workshopLines.map((line) => ({
        ...this.mapProductionLineToNode(line),
        children: equipment
          .filter((eq) => eq.productionLineId === line.id)
          .map((eq) => this.mapEquipmentToNode(eq)),
      }));

      return {
        id: workshop.id,
        name: workshop.name,
        type: 'workshop' as const,
        children,
        metrics: this.calculateNodeMetrics(workshop.id, 'workshop'),
      };
    });
  }

  getWorkshops(): HierarchyNode[] {
    const { workshops } = useDataStore.getState();

    return workshops.map((workshop) => ({
      id: workshop.id,
      name: workshop.name,
      type: 'workshop' as const,
      metrics: this.calculateNodeMetrics(workshop.id, 'workshop'),
    }));
  }

  getProductionLines(workshopId: string): HierarchyNode[] {
    const { productionLines } = useDataStore.getState();

    return productionLines
      .filter((line) => line.workshopId === workshopId)
      .map((line) => ({
        ...this.mapProductionLineToNode(line),
        metrics: this.calculateNodeMetrics(line.id, 'productionLine'),
      }));
  }

  getEquipment(productionLineId: string): HierarchyNode[] {
    const { equipment } = useDataStore.getState();

    return equipment
      .filter((eq) => eq.productionLineId === productionLineId)
      .map((eq) => ({
        ...this.mapEquipmentToNode(eq),
        metrics: this.calculateNodeMetrics(eq.id, 'equipment'),
      }));
  }

  calculateNodeMetrics(nodeId: string, level: HierarchyLevel): HierarchyNodeMetrics {
    const { productionRecords, downtimeRecords, equipment, productionLines } =
      useDataStore.getState();

    let targetEquipment: Equipment[] = [];

    if (level === 'workshop') {
      const workshopLines = productionLines.filter((line) => line.workshopId === nodeId);
      const lineIds = workshopLines.map((l) => l.id);
      targetEquipment = equipment.filter((eq) => lineIds.includes(eq.productionLineId));
    } else if (level === 'productionLine') {
      targetEquipment = equipment.filter((eq) => eq.productionLineId === nodeId);
    } else {
      const eq = equipment.find((e) => e.id === nodeId);
      targetEquipment = eq ? [eq] : [];
    }

    if (targetEquipment.length === 0) {
      return {
        oee: 0,
        availability: 0,
        performance: 0,
        quality: 0,
        output: 0,
        downtime: 0,
      };
    }

    const equipmentIds = targetEquipment.map((e) => e.id);
    const filteredProduction = productionRecords.filter((r) =>
      equipmentIds.includes(r.equipmentId)
    );
    const filteredDowntime = downtimeRecords.filter((r) =>
      equipmentIds.includes(r.equipmentId)
    );

    const totalOutput = filteredProduction.reduce((sum, r) => sum + r.outputQuantity, 0);
    const totalDowntime = filteredDowntime.reduce((sum, r) => sum + r.duration, 0);

    if (filteredProduction.length === 0) {
      return {
        oee: 0,
        availability: 0,
        performance: 0,
        quality: 0,
        output: totalOutput,
        downtime: totalDowntime,
      };
    }

    const result = this.calculator.calculate({
      productionRecords: filteredProduction,
      downtimeRecords: filteredDowntime,
      period: {
        start: new Date(Math.min(...filteredProduction.map((r) => r.timestamp.getTime()))),
        end: new Date(Math.max(...filteredProduction.map((r) => r.timestamp.getTime()))),
        granularity: 'day',
      },
    });

    return {
      oee: result.oee,
      availability: result.availability,
      performance: result.performance,
      quality: result.quality,
      output: totalOutput,
      downtime: totalDowntime,
    };
  }

  getNodeById(nodeId: string, level: HierarchyLevel): HierarchyNode | null {
    const { workshops, productionLines, equipment } = useDataStore.getState();

    if (level === 'workshop') {
      const workshop = workshops.find((w) => w.id === nodeId);
      return workshop
        ? {
            id: workshop.id,
            name: workshop.name,
            type: 'workshop',
            metrics: this.calculateNodeMetrics(workshop.id, 'workshop'),
          }
        : null;
    } else if (level === 'productionLine') {
      const line = productionLines.find((l) => l.id === nodeId);
      return line
        ? {
            ...this.mapProductionLineToNode(line),
            metrics: this.calculateNodeMetrics(line.id, 'productionLine'),
          }
        : null;
    } else {
      const eq = equipment.find((e) => e.id === nodeId);
      return eq
        ? {
            ...this.mapEquipmentToNode(eq),
            metrics: this.calculateNodeMetrics(eq.id, 'equipment'),
          }
        : null;
    }
  }

  private mapProductionLineToNode(line: ProductionLine): HierarchyNode {
    return {
      id: line.id,
      name: line.name,
      type: 'productionLine',
      parentId: line.workshopId,
    };
  }

  private mapEquipmentToNode(eq: Equipment): HierarchyNode {
    return {
      id: eq.id,
      name: eq.name,
      type: 'equipment',
      parentId: eq.productionLineId,
      status: eq.status,
      code: eq.code,
    };
  }
}
