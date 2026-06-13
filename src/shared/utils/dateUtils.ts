import {
  format,
  isSameDay,
  addHours,
  differenceInMinutes,
  startOfHour,
  endOfHour,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
} from 'date-fns';

export type Shift = 'morning' | 'afternoon' | 'night';

export function formatDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function formatDateTime(date: Date): string {
  return format(date, 'yyyy-MM-dd HH:mm');
}

export function formatTime(date: Date): string {
  return format(date, 'HH:mm');
}

export function getShiftName(shift: Shift): string {
  const shiftMap: Record<Shift, string> = {
    morning: '早班',
    afternoon: '中班',
    night: '晚班',
  };
  return shiftMap[shift];
}

export function getShiftHours(shift: Shift): { start: number; end: number } {
  const shiftHoursMap: Record<Shift, { start: number; end: number }> = {
    morning: { start: 8, end: 16 },
    afternoon: { start: 16, end: 24 },
    night: { start: 0, end: 8 },
  };
  return shiftHoursMap[shift];
}

export type Granularity = 'hour' | 'day' | 'week' | 'month';

export function getDateRange(
  granularity: Granularity,
  baseDate: Date = new Date()
): { start: Date; end: Date } {
  switch (granularity) {
    case 'hour':
      return {
        start: startOfHour(baseDate),
        end: endOfHour(baseDate),
      };
    case 'day':
      return {
        start: startOfDay(baseDate),
        end: endOfDay(baseDate),
      };
    case 'week':
      return {
        start: startOfWeek(baseDate, { weekStartsOn: 1 }),
        end: endOfWeek(baseDate, { weekStartsOn: 1 }),
      };
    case 'month':
      return {
        start: startOfMonth(baseDate),
        end: endOfMonth(baseDate),
      };
    default:
      throw new Error(`Unsupported granularity: ${granularity}`);
  }
}

export function checkSameDay(date1: Date, date2: Date): boolean {
  return isSameDay(date1, date2);
}

export function addHoursToDate(date: Date, hours: number): Date {
  return addHours(date, hours);
}

export function diffMinutes(start: Date, end: Date): number {
  return differenceInMinutes(end, start);
}
