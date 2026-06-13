export type OeeFormatResult = {
  display: string;
  colorClass: string;
};

export function formatOeeValue(value: number): OeeFormatResult {
  const percentage = value * 100;
  const display = `${percentage.toFixed(1)}%`;

  let colorClass: string;
  if (percentage >= 85) {
    colorClass = 'text-green-600';
  } else if (percentage >= 70) {
    colorClass = 'text-yellow-600';
  } else {
    colorClass = 'text-red-600';
  }

  return { display, colorClass };
}

export type StatusFormatResult = {
  display: string;
  colorClass: string;
  dotColor: string;
};

export function formatStatus(status: string): StatusFormatResult {
  const statusMap: Record<string, StatusFormatResult> = {
    running: {
      display: '运行中',
      colorClass: 'text-green-600 bg-green-50',
      dotColor: 'bg-green-500',
    },
    stopped: {
      display: '已停机',
      colorClass: 'text-red-600 bg-red-50',
      dotColor: 'bg-red-500',
    },
    idle: {
      display: '空闲',
      colorClass: 'text-yellow-600 bg-yellow-50',
      dotColor: 'bg-yellow-500',
    },
    maintenance: {
      display: '维护中',
      colorClass: 'text-blue-600 bg-blue-50',
      dotColor: 'bg-blue-500',
    },
  };

  return (
    statusMap[status] || {
      display: status,
      colorClass: 'text-gray-600 bg-gray-50',
      dotColor: 'bg-gray-500',
    }
  );
}

export function getLossColor(lossTypeId: string): string {
  const colorMap: Record<string, string> = {
    planned_downtime: '#3B82F6',
    unplanned_downtime: '#EF4444',
    setup_adjustment: '#F59E0B',
    idling_minor_stops: '#F97316',
    reduced_speed: '#8B5CF6',
    minor_stoppage: '#EC4899',
    scrap_rework: '#10B981',
    startup_yield_loss: '#06B6D4',
    availability_loss: '#EF4444',
    performance_loss: '#F59E0B',
    quality_loss: '#10B981',
  };

  return colorMap[lossTypeId] || '#6B7280';
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength)}...`;
}
