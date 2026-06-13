import type { ProductionRecord, Shift } from '../types/production';
import { mockEquipment, mockOperators } from './equipmentData';

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getPastDate(daysAgo: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(0, 0, 0, 0);
  return date;
}

function getShiftTime(shift: Shift, baseDate: Date): Date {
  const date = new Date(baseDate);
  if (shift === 'morning') {
    date.setHours(8, 0, 0, 0);
  } else if (shift === 'afternoon') {
    date.setHours(16, 0, 0, 0);
  } else {
    date.setHours(0, 0, 0, 0);
  }
  return date;
}

const shifts: Shift[] = ['morning', 'afternoon', 'night'];

function generateProductionRecords(): ProductionRecord[] {
  const records: ProductionRecord[] = [];
  let recordId = 1;

  for (let day = 13; day >= 0; day--) {
    const recordDate = getPastDate(day);
    
    for (const equipment of mockEquipment) {
      for (const shift of shifts) {
        const outputQuantity = randomInt(80, 120);
        const defectQuantity = randomInt(1, 8);
        const goodQuantity = outputQuantity - defectQuantity;
        
        const operator = mockOperators[randomInt(0, mockOperators.length - 1)];
        
        records.push({
          id: `pr-${String(recordId).padStart(4, '0')}`,
          equipmentId: equipment.id,
          timestamp: getShiftTime(shift, recordDate),
          shift,
          operatorId: operator.id,
          outputQuantity,
          goodQuantity: Math.max(goodQuantity, 0),
          defectQuantity,
          plannedProductionTime: 480,
          actualRunTime: randomInt(380, 460),
          plannedDowntime: randomInt(20, 40),
        });
        
        recordId++;
      }
    }
  }
  
  return records;
}

export const mockProductionRecords: ProductionRecord[] = generateProductionRecords();
