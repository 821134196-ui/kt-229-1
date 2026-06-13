import { useMemo, useState, useEffect } from 'react';
import { Calendar, Clock, Play, Square, Pause, Settings, ZoomIn, ZoomOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { TimelineGanttChart } from '@/modules/visualization/charts/TimelineGanttChart';
import { TimelineGenerator } from '../core/TimelineGenerator';
import type { TimelineSegment, TimelineStatus, HierarchyNode } from '../types';
import type { TimelineEvent } from '@/modules/visualization/types';
import { useDataStore } from '@/store/useDataStore';

interface EquipmentTimelineProps {
  equipment: HierarchyNode;
  date?: Date;
  className?: string;
}

const statusStats: Record<TimelineStatus, { count: number; duration: number }> = {
  running: { count: 0, duration: 0 },
  stopped: { count: 0, duration: 0 },
  idle: { count: 0, duration: 0 },
  maintenance: { count: 0, duration: 0 },
};

export function EquipmentTimeline({
  equipment,
  date = new Date(),
  className = '',
}: EquipmentTimelineProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(date);
  const [segments, setSegments] = useState<TimelineSegment[]>([]);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [hoveredSegment, setHoveredSegment] = useState<TimelineSegment | null>(null);
  const { isLoaded, getEquipmentById } = useDataStore();

  const timelineGenerator = useMemo(() => new TimelineGenerator(), []);

  useEffect(() => {
    if (!isLoaded) return;
    const data = timelineGenerator.generateEquipmentTimeline(equipment.id, selectedDate);
    setSegments(data);
  }, [equipment.id, selectedDate, isLoaded, timelineGenerator]);

  const eq = useMemo(() => getEquipmentById(equipment.id), [equipment.id, getEquipmentById]);

  const chartData = useMemo((): TimelineEvent[] => {
    return segments.map((segment, index) => ({
      id: `seg-${index}`,
      startTime: segment.startTime.getTime(),
      endTime: segment.endTime.getTime(),
      type: segment.status === 'stopped' ? 'downtime' : segment.status === 'idle' ? 'standby' : segment.status,
      equipment: equipment.name,
      description: segment.description,
      duration: segment.duration,
    }));
  }, [segments, equipment.name]);

  const statistics = useMemo(() => {
    const stats = JSON.parse(JSON.stringify(statusStats)) as typeof statusStats;

    segments.forEach((segment) => {
      stats[segment.status].count += 1;
      stats[segment.status].duration += segment.duration;
    });

    return stats;
  }, [segments]);

  const totalDuration = useMemo(() => {
    return Object.values(statistics).reduce((sum, s) => sum + s.duration, 0);
  }, [statistics]);

  const statusColorMap: Record<TimelineStatus, string> = {
    running: 'bg-green-500',
    stopped: 'bg-red-500',
    idle: 'bg-yellow-500',
    maintenance: 'bg-purple-500',
  };

  const statusLabelMap: Record<TimelineStatus, string> = {
    running: '运行',
    stopped: '停机',
    idle: '待机',
    maintenance: '维护',
  };

  const handleDateChange = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    if (direction === 'prev') {
      newDate.setDate(newDate.getDate() - 1);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    setSelectedDate(newDate);
  };

  const handleZoom = (direction: 'in' | 'out') => {
    setZoomLevel((prev) => {
      if (direction === 'in') return Math.min(prev + 0.25, 3);
      return Math.max(prev - 0.25, 0.5);
    });
  };

  const chartStartTime = useMemo(() => {
    const start = new Date(selectedDate);
    start.setHours(0, 0, 0, 0);
    return start.getTime();
  }, [selectedDate]);

  const chartEndTime = useMemo(() => {
    const end = new Date(selectedDate);
    end.setHours(23, 59, 59, 999);
    return end.getTime();
  }, [selectedDate]);

  const formatDuration = (minutes: number): string => {
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${hours}h ${mins}m`;
    }
    return `${minutes}m`;
  };

  return (
    <div
      className={cn(
        'space-y-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6',
        className
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="text-blue-600" size={24} />
            {equipment.name} 运行时间线
          </h2>
          {eq?.code && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              设备编号: {eq.code}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700 rounded-lg p-1">
            <button
              type="button"
              onClick={() => handleDateChange('prev')}
              className="p-2 rounded-md hover:bg-white dark:hover:bg-slate-600 transition-colors text-slate-600 dark:text-slate-300"
            >
              <span className="text-lg">←</span>
            </button>
            <div className="flex items-center gap-2 px-3 py-1.5">
              <Calendar size={16} className="text-slate-500" />
              <span className="text-sm font-medium text-slate-900 dark:text-white">
                {format(selectedDate, 'yyyy年MM月dd日')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleDateChange('next')}
              className="p-2 rounded-md hover:bg-white dark:hover:bg-slate-600 transition-colors text-slate-600 dark:text-slate-300"
            >
              <span className="text-lg">→</span>
            </button>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700 rounded-lg p-1">
            <button
              type="button"
              onClick={() => handleZoom('out')}
              className="p-2 rounded-md hover:bg-white dark:hover:bg-slate-600 transition-colors text-slate-600 dark:text-slate-300"
              disabled={zoomLevel <= 0.5}
            >
              <ZoomOut size={18} />
            </button>
            <span className="px-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              type="button"
              onClick={() => handleZoom('in')}
              className="p-2 rounded-md hover:bg-white dark:hover:bg-slate-600 transition-colors text-slate-600 dark:text-slate-300"
              disabled={zoomLevel >= 3}
            >
              <ZoomIn size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {(Object.keys(statistics) as TimelineStatus[]).map((status) => {
          const stat = statistics[status];
          const percentage = totalDuration > 0 ? (stat.duration / totalDuration) * 100 : 0;
          const Icon = status === 'running' ? Play : status === 'stopped' ? Square : status === 'idle' ? Pause : Settings;

          return (
            <div
              key={status}
              className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 hover:shadow-md transition-shadow cursor-pointer"
              onMouseEnter={() =>
                setHoveredSegment({
                  startTime: new Date(),
                  endTime: new Date(),
                  status,
                  duration: stat.duration,
                  description: statusLabelMap[status],
                })
              }
              onMouseLeave={() => setHoveredSegment(null)}
            >
              <div className="flex items-center gap-3 mb-3">
                <div
                  className={cn(
                    'p-2 rounded-lg',
                    statusColorMap[status].replace('bg-', 'bg-opacity-20 text-').replace('-500', '-600')
                  )}
                >
                  <Icon size={18} />
                </div>
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{statusLabelMap[status]}</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {stat.count}
                    <span className="text-sm font-normal text-slate-500 ml-1">次</span>
                  </p>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">时长</span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {formatDuration(stat.duration)}
                  </span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all duration-500', statusColorMap[status])}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <p className="text-xs text-right text-slate-500 dark:text-slate-400">
                  {percentage.toFixed(1)}%
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {hoveredSegment && (
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <div className="flex items-center gap-2 text-blue-800 dark:text-blue-200">
            <div className={cn('w-3 h-3 rounded-full', statusColorMap[hoveredSegment.status])} />
            <span className="font-medium">{statusLabelMap[hoveredSegment.status]}</span>
            {hoveredSegment.description && (
              <span className="text-sm text-blue-600 dark:text-blue-400">
                - {hoveredSegment.description}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="relative">
        <TimelineGanttChart
          data={chartData}
          height={350}
          startTime={chartStartTime}
          endTime={chartEndTime}
          onItemClick={(item) => {
            const segment = segments.find(
              (s) => s.startTime.getTime() === item.startTime && s.endTime.getTime() === item.endTime
            );
            if (segment) {
              setHoveredSegment(segment);
            }
          }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-2">
        <div className="text-sm text-slate-500 dark:text-slate-400">状态图例:</div>
        {(Object.keys(statusColorMap) as TimelineStatus[]).map((status) => (
          <div key={status} className="flex items-center gap-2">
            <div className={cn('w-3 h-3 rounded-full', statusColorMap[status])} />
            <span className="text-sm text-slate-600 dark:text-slate-300">
              {statusLabelMap[status]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
