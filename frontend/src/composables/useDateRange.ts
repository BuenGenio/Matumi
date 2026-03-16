import { ref, computed } from 'vue';
import type { DateRange, Period } from '@/types/analytics';

const STORAGE_KEY = 'matumi_date_range_index';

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

const initialIndex = (() => {
  if (typeof window === 'undefined') {
    return 6;
  }

  const saved = Number(window.localStorage.getItem(STORAGE_KEY) || '6');
  return Number.isInteger(saved) && saved >= 0 && saved < PRESETS.length ? saved : 6;
})();

const selectedIndex = ref(initialIndex);
const current = computed(() => PRESETS[selectedIndex.value]);
const period = computed(() => current.value.period);
const date = computed(() => current.value.date);
const label = computed(() => current.value.label);

export function useDateRange() {
  function select(index: number) {
    if (index >= 0 && index < PRESETS.length) {
      selectedIndex.value = index;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, String(index));
      }
    }
  }

  function selectByPeriodDate(p: Period, d: string) {
    const idx = PRESETS.findIndex((pr) => pr.period === p && pr.date === d);
    if (idx >= 0) {
      selectedIndex.value = idx;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, String(idx));
      }
    }
  }

  return { presets: PRESETS, selectedIndex, current, period, date, label, select, selectByPeriodDate };
}
