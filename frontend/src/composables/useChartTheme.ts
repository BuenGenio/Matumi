import { computed } from 'vue';
import { useThemeStore } from '@/stores/theme.store';

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') {
    return fallback;
  }

  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function withAlpha(color: string, alpha: number): string {
  if (color.startsWith('rgba(')) {
    return color.replace(/rgba\((.+),\s*[\d.]+\)/, `rgba($1, ${alpha})`);
  }

  if (color.startsWith('rgb(')) {
    return color.replace('rgb(', 'rgba(').replace(')', `, ${alpha})`);
  }

  if (color.startsWith('#')) {
    const hex = color.slice(1);
    const normalized = hex.length === 3
      ? hex.split('').map((value) => value + value).join('')
      : hex;
    const int = Number.parseInt(normalized, 16);
    const r = (int >> 16) & 255;
    const g = (int >> 8) & 255;
    const b = int & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  return color;
}

export function useChartTheme() {
  const themeStore = useThemeStore();

  return computed(() => {
    themeStore.resolvedTheme;

    return {
      echartsTheme: themeStore.resolvedTheme,
      accent: cssVar('--color-accent', '#2563eb'),
      accentLight: cssVar('--color-accent-light', '#3b82f6'),
      success: cssVar('--color-success', '#16a34a'),
      warning: cssVar('--color-warning', '#d97706'),
      danger: cssVar('--color-danger', '#dc2626'),
      textPrimary: cssVar('--color-text-primary', '#0f172a'),
      textSecondary: cssVar('--color-text-secondary', 'rgba(15, 23, 42, 0.75)'),
      textMuted: cssVar('--color-text-muted', 'rgba(51, 65, 85, 0.58)'),
      grid: cssVar('--color-chart-grid', 'rgba(148, 163, 184, 0.15)'),
      axis: cssVar('--color-chart-axis', 'rgba(100, 116, 139, 0.7)'),
      tooltipBg: cssVar('--color-chart-tooltip-bg', 'rgba(255, 255, 255, 0.96)'),
      tooltipBorder: cssVar('--color-chart-tooltip-border', 'rgba(148, 163, 184, 0.24)'),
      surfaceSoft: cssVar('--color-surface-soft', 'rgba(148, 163, 184, 0.08)'),
      alpha: withAlpha,
    };
  });
}
