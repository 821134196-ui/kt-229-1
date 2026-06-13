import type { DowntimeRecord } from '../types/production';
import { mockEquipment, mockOperators } from './equipmentData';
import { mockDowntimeReasons } from './downtimeReasons';

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getPastDate(daysAgo: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(0, 0, 0, 0);
  return date;
}

function isPlannedCategory(category: string): boolean {
  return category === '计划停机' || category === '换型调整';
}

function generateDescription(reason: typeof mockDowntimeReasons[0], duration: number): string {
  const descriptions: Record<string, string[]> = {
    '设备故障': ['设备异常报警，已通知维修人员处理', '关键部件磨损，需要紧急更换', '系统过载保护触发，停机检查'],
    '换型调整': ['产品型号切换，进行参数调整', '模具更换完成，进行试生产验证', '工艺参数优化，调整设备设定'],
    '物料供应': ['原材料供应中断，等待补货', '辅料消耗完毕，正在更换', '供料系统堵塞，正在清理'],
    '质量问题': ['首件检验不合格，停机调整', '连续出现次品，排查原因', '质量抽检异常，暂停生产'],
    '计划停机': ['班前安全会议', '定期设备保养维护', '交接班设备检查'],
    '其他': ['等待上工序物料供应', '临时停水停电通知', '等待质量检测结果'],
  };
  
  const categoryDescs = descriptions[reason.category] || ['设备停机'];
  const baseDesc = categoryDescs[randomInt(0, categoryDescs.length - 1)];
  return `${baseDesc}，时长约${duration}分钟`;
}

function generateDowntimeRecords(): DowntimeRecord[] {
  const records: DowntimeRecord[] = [];
  let recordId = 1;

  for (let day = 13; day >= 0; day--) {
    const recordDate = getPastDate(day);
    
    for (const equipment of mockEquipment) {
      const recordsPerDay = randomInt(2, 5);
      const usedHours = new Set<number>();
      
      for (let i = 0; i < recordsPerDay; i++) {
        const reason = mockDowntimeReasons[randomInt(0, mockDowntimeReasons.length - 1)];
        const duration = randomInt(5, 120);
        
        let hour: number;
        do {
          hour = randomInt(0, 23);
        } while (usedHours.has(hour) && usedHours.size < 24);
        usedHours.add(hour);
        
        const minute = randomInt(0, 59);
        
        const startTime = new Date(recordDate);
        startTime.setHours(hour, minute, 0, 0);
        
        const endTime = new Date(startTime);
        endTime.setMinutes(endTime.getMinutes() + duration);
        
        const operator = mockOperators[randomInt(0, mockOperators.length - 1)];
        
        records.push({
          id: `dt-${String(recordId).padStart(4, '0')}`,
          equipmentId: equipment.id,
          startTime,
          endTime,
          duration,
          reasonCode: reason.code,
          reasonCategory: reason.category,
          description: generateDescription(reason, duration),
          isPlanned: isPlannedCategory(reason.category),
          operatorId: operator.id,
        });
        
        recordId++;
      }
    }
  }
  
  return records;
}

export const mockDowntimeRecords: DowntimeRecord[] = generateDowntimeRecords();
