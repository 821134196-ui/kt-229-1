import type { ComposeOption } from 'echarts/core';
import type {
  LineSeriesOption,
  BarSeriesOption,
  GaugeSeriesOption,
  RadarSeriesOption,
  HeatmapSeriesOption,
} from 'echarts/charts';

type GaugeColorStop = NonNullable<GaugeSeriesOption['axisLine']>['lineStyle']['color'];

export type ChartOption = ComposeOption<
  | LineSeriesOption
  | BarSeriesOption
  | GaugeSeriesOption
  | RadarSeriesOption
  | HeatmapSeriesOption
>;

export const industrialColors = {
  primary: '#1e88e5',
  success: '#43a047',
  warning: '#fb8c00',
  danger: '#e53935',
  info: '#8e24aa',
  cyan: '#00acc1',
  orange: '#f4511e',
  gray: '#78909c',
  darkBg: '#0f172a',
  darkCard: '#1e293b',
  darkBorder: '#334155',
  lightBg: '#f8fafc',
  lightCard: '#ffffff',
  lightBorder: '#e2e8f0',
};

export const colorPalette = [
  industrialColors.primary,
  industrialColors.success,
  industrialColors.warning,
  industrialColors.danger,
  industrialColors.info,
  industrialColors.cyan,
  industrialColors.orange,
  '#6d4c41',
  '#546e7a',
  '#283593',
];

export const statusColors = {
  running: industrialColors.success,
  downtime: industrialColors.danger,
  standby: industrialColors.warning,
  maintenance: industrialColors.info,
};

export const gaugeColors: GaugeColorStop = [
  [0.7, industrialColors.danger],
  [0.85, industrialColors.warning],
  [1, industrialColors.success],
];

export function createIndustrialTheme(isDark: boolean) {
  const bgColor = isDark ? industrialColors.darkBg : industrialColors.lightBg;
  const cardBg = isDark ? industrialColors.darkCard : industrialColors.lightCard;
  const textColor = isDark ? '#e2e8f0' : '#1e293b';
  const textColorSecondary = isDark ? '#94a3b8' : '#64748b';
  const borderColor = isDark ? industrialColors.darkBorder : industrialColors.lightBorder;
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(100, 116, 139, 0.1)';

  return {
    backgroundColor: 'transparent',
    color: colorPalette,
    textStyle: {
      color: textColor,
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    },
    title: {
      textStyle: {
        color: textColor,
        fontSize: 16,
        fontWeight: 600,
      },
      subtextStyle: {
        color: textColorSecondary,
        fontSize: 12,
      },
    },
    legend: {
      textStyle: {
        color: textColorSecondary,
        fontSize: 12,
      },
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 16,
    },
    grid: {
      left: 48,
      right: 24,
      top: 48,
      bottom: 48,
    },
    categoryAxis: {
      axisLine: {
        show: true,
        lineStyle: {
          color: borderColor,
          width: 1,
        },
      },
      axisTick: {
        show: false,
      },
      axisLabel: {
        color: textColorSecondary,
        fontSize: 11,
        margin: 8,
      },
      splitLine: {
        show: false,
      },
    },
    valueAxis: {
      axisLine: {
        show: false,
      },
      axisTick: {
        show: false,
      },
      axisLabel: {
        color: textColorSecondary,
        fontSize: 11,
        margin: 8,
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: gridColor,
          width: 1,
          type: 'dashed' as const,
        },
      },
      splitArea: {
        show: false,
      },
    },
    tooltip: {
      backgroundColor: cardBg,
      borderColor: borderColor,
      borderWidth: 1,
      padding: [12, 16],
      textStyle: {
        color: textColor,
        fontSize: 12,
      },
      extraCssText: 'box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); border-radius: 8px;',
    },
    axisPointer: {
      lineStyle: {
        color: industrialColors.primary,
        width: 1,
        type: 'dashed' as const,
      },
      label: {
        backgroundColor: industrialColors.primary,
        color: '#ffffff',
        fontSize: 11,
        padding: [4, 8],
        borderRadius: 4,
      },
    },
    lineStyle: {
      width: 2,
    },
    itemStyle: {
      borderWidth: 0,
    },
    barMaxWidth: 32,
    animationDuration: 800,
    animationEasing: 'cubicOut' as const,
    bgColor,
    cardBg,
    textColor,
    textColorSecondary,
    borderColor,
    gridColor,
  };
}

export type IndustrialTheme = ReturnType<typeof createIndustrialTheme>;

export const industrialThemeLight = createIndustrialTheme(false);
export const industrialThemeDark = createIndustrialTheme(true);
