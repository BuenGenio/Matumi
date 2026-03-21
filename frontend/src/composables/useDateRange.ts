import { ref, computed } from 'vue';
import type { DateRange, Period } from '@/types/analytics';

const STORAGE_KEY = 'matumi_date_range_index';
const CUSTOM_RANGE_KEY = 'matumi_custom_date_range';

const PRESETS: DateRange[] = [
  { period: 'day', date: 'today', label: 'Today' },
  { period: 'day', date: 'yesterday', label: 'Yesterday' },
  { period: 'week', date: 'today', label: 'This Week' },
  { period: 'month', date: 'today', label: 'This Month' },
  { period: 'year', date: 'today', label: 'This Year' },
  { period: 'day', date: 'last7', label: 'Last 7 Days' },
  { period: 'day', date: 'last30', label: 'Last 30 Days' },
  { period: 'month', date: 'last12', label: 'Last 12 Months' },
];

function parseStoredCustom(): { from: string; to: string } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CUSTOM_RANGE_KEY);
    if (!raw) return null;
    const o = JSON.parse(raw) as { from?: string; to?: string };
    if (o.from && o.to && /^\d{4}-\d{2}-\d{2}$/.test(o.from) && /^\d{4}-\d{2}-\d{2}$/.test(o.to)) {
      return o.from <= o.to ? { from: o.from, to: o.to } : { from: o.to, to: o.from };
    }
  } catch {
    /* ignore */
  }
  return null;
}

const initialIndex = (() => {
  if (typeof window === 'undefined') {
    return 6;
  }

  const saved = Number(window.localStorage.getItem(STORAGE_KEY) || '6');
  return Number.isInteger(saved) && saved >= 0 && saved < PRESETS.length ? saved : 6;
})();

const storedCustom = typeof window !== 'undefined' ? parseStoredCustom() : null;

const selectedIndex = ref(initialIndex);
const useCustom = ref(!!storedCustom);
const customFrom = ref(storedCustom?.from ?? '');
const customTo = ref(storedCustom?.to ?? '');

const presetCurrent = computed(() => PRESETS[selectedIndex.value]);

/** Matomo API: period + date (comma range when custom) */
const period = computed<Period>(() => (useCustom.value ? 'range' : presetCurrent.value.period));

const date = computed(() => {
  if (useCustom.value && customFrom.value && customTo.value) {
    return `${customFrom.value},${customTo.value}`;
  }
  return presetCurrent.value.date;
});

function formatRangeHuman(from: string, to: string): string {
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
  const a = new Date(from + 'T12:00:00');
  const b = new Date(to + 'T12:00:00');
  if (from === to) {
    return a.toLocaleDateString(undefined, opts);
  }
  return `${a.toLocaleDateString(undefined, opts)} – ${b.toLocaleDateString(undefined, opts)}`;
}

const label = computed(() => {
  if (useCustom.value && customFrom.value && customTo.value) {
    return formatRangeHuman(customFrom.value, customTo.value);
  }
  return presetCurrent.value.label;
});

const isCustom = computed(() => useCustom.value && !!customFrom.value && !!customTo.value);

/**
 * For VisitsSummary series: use daily buckets across the same calendar span when in custom range.
 */
const seriesPeriod = computed(() => (isCustom.value ? 'day' : presetCurrent.value.period));

const seriesDate = computed(() => {
  if (isCustom.value && customFrom.value && customTo.value) {
    return `${customFrom.value},${customTo.value}`;
  }
  const p = presetCurrent.value.period;
  if (p === 'day') return 'last30';
  return 'last12';
});

export function useDateRange() {
  function select(index: number) {
    if (index >= 0 && index < PRESETS.length) {
      useCustom.value = false;
      customFrom.value = '';
      customTo.value = '';
      selectedIndex.value = index;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, String(index));
        window.localStorage.removeItem(CUSTOM_RANGE_KEY);
      }
    }
  }

  function applyCustomRange(from: string, to: string) {
    const [a, b] = from <= to ? [from, to] : [to, from];
    customFrom.value = a;
    customTo.value = b;
    useCustom.value = true;
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(CUSTOM_RANGE_KEY, JSON.stringify({ from: a, to: b }));
    }
  }

  function clearCustom() {
    useCustom.value = false;
    customFrom.value = '';
    customTo.value = '';
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(CUSTOM_RANGE_KEY);
    }
  }

  function selectByPeriodDate(p: Period, d: string) {
    const idx = PRESETS.findIndex((pr) => pr.period === p && pr.date === d);
    if (idx >= 0) {
      useCustom.value = false;
      customFrom.value = '';
      customTo.value = '';
      selectedIndex.value = idx;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, String(idx));
        window.localStorage.removeItem(CUSTOM_RANGE_KEY);
      }
    }
  }

  return {
    presets: PRESETS,
    selectedIndex,
    useCustom,
    customFrom,
    customTo,
    isCustom,
    current: presetCurrent,
    period,
    date,
    label,
    seriesPeriod,
    seriesDate,
    select,
    applyCustomRange,
    clearCustom,
    selectByPeriodDate,
  };
}
