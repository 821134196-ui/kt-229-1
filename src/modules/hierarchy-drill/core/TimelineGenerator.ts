import { startOfDay, endOfDay, addMinutes, isBefore, differenceInMinutes } from 'date-fns';
import type { TimelineSegment, TimelineStatus } from '../types';
import { useDataStore } from '@/store/useDataStore';

const statusDescriptions: Record<TimelineStatus, string[]> = {
  running: ['正常生产', '高效运行', '稳定运行'],
  stopped: ['设备故障', '计划停机', '紧急维修'],
  idle: ['待料', '产品换型', '等待指令'],
  maintenance: ['定期维护', '设备检修', '更换模具'],
};

export class TimelineGenerator {
  generateEquipmentTimeline(equipmentId: string, date: Date): TimelineSegment[] {
    const { downtimeRecords, getEquipmentById } = useDataStore.getState();
    const equipment = getEquipmentById(equipmentId);

    if (!equipment) {
      return [];
    }

    const dayStart = startOfDay(date);
    const dayEnd = endOfDay(date);

    const equipmentDowntime = downtimeRecords.filter(
      (record) =>
        record.equipmentId === equipmentId &&
        record.startTime >= dayStart &&
        record.endTime <= dayEnd
    );

    const segments: TimelineSegment[] = [];
    let currentTime = new Date(dayStart);

    for (const downtime of equipmentDowntime) {
      if (isBefore(currentTime, downtime.startTime)) {
        const gapSegments = this.generateRandomSegments(
          currentTime,
          downtime.startTime,
          'running'
        );
        segments.push(...gapSegments);
      }

      const status = this.mapDowntimeToStatus(downtime.reasonCategory);
      segments.push({
        startTime: new Date(downtime.startTime),
        endTime: new Date(downtime.endTime),
        status,
        duration: downtime.duration,
        description: downtime.description,
      });

      currentTime = new Date(downtime.endTime);
    }

    if (isBefore(currentTime, dayEnd)) {
      const remainingSegments = this.generateRandomSegments(currentTime, dayEnd, 'running');
      segments.push(...remainingSegments);
    }

    return this.mergeAdjacentSegments(segments);
  }

  private generateRandomSegments(
    startTime: Date,
    endTime: Date,
    defaultStatus: TimelineStatus
  ): TimelineSegment[] {
    const segments: TimelineSegment[] = [];
    let currentTime = new Date(startTime);
    const totalDuration = differenceInMinutes(endTime, startTime);

    if (totalDuration <= 0) {
      return segments;
    }

    const statusProbabilities: Array<{ status: TimelineStatus; prob: number }> = [
      { status: 'running', prob: 0.7 },
      { status: 'idle', prob: 0.2 },
      { status: 'maintenance', prob: 0.1 },
    ];

    while (isBefore(currentTime, endTime)) {
      const maxSegmentDuration = Math.min(
        this.getRandomInt(15, 120),
        differenceInMinutes(endTime, currentTime)
      );

      if (maxSegmentDuration <= 0) break;

      const rand = Math.random();
      let status: TimelineStatus = defaultStatus;
      let cumulativeProb = 0;

      for (const { status: s, prob } of statusProbabilities) {
        cumulativeProb += prob;
        if (rand < cumulativeProb) {
          status = s;
          break;
        }
      }

      const segmentEnd = addMinutes(currentTime, maxSegmentDuration);
      const descriptions = statusDescriptions[status];
      const description = descriptions[Math.floor(Math.random() * descriptions.length)];

      segments.push({
        startTime: new Date(currentTime),
        endTime: new Date(segmentEnd),
        status,
        duration: maxSegmentDuration,
        description,
      });

      currentTime = new Date(segmentEnd);
    }

    return segments;
  }

  private mapDowntimeToStatus(category: string): TimelineStatus {
    const categoryMap: Record<string, TimelineStatus> = {
      故障停机: 'stopped',
      计划停机: 'maintenance',
      换型调整: 'idle',
      待料: 'idle',
      故障: 'stopped',
      维护: 'maintenance',
      其他: 'idle',
    };
    return categoryMap[category] || 'stopped';
  }

  mergeAdjacentSegments(segments: TimelineSegment[]): TimelineSegment[] {
    if (segments.length <= 1) {
      return segments;
    }

    const merged: TimelineSegment[] = [];
    let currentSegment = { ...segments[0] };

    for (let i = 1; i < segments.length; i++) {
      const nextSegment = segments[i];

      if (
        currentSegment.status === nextSegment.status &&
        currentSegment.endTime.getTime() === nextSegment.startTime.getTime()
      ) {
        currentSegment.endTime = new Date(nextSegment.endTime);
        currentSegment.duration += nextSegment.duration;
        if (nextSegment.description && !currentSegment.description) {
          currentSegment.description = nextSegment.description;
        }
      } else {
        merged.push(currentSegment);
        currentSegment = { ...nextSegment };
      }
    }

    merged.push(currentSegment);
    return merged;
  }

  private getRandomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  getStatusColor(status: TimelineStatus): string {
    const colorMap: Record<TimelineStatus, string> = {
      running: '#43a047',
      stopped: '#e53935',
      idle: '#fb8c00',
      maintenance: '#8e24aa',
    };
    return colorMap[status];
  }

  getStatusLabel(status: TimelineStatus): string {
    const labelMap: Record<TimelineStatus, string> = {
      running: '运行',
      stopped: '停机',
      idle: '待机',
      maintenance: '维护',
    };
    return labelMap[status];
  }
}
