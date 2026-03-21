<template>
  <div class="relative" ref="containerRef">
    <button
      type="button"
      @click.stop="toggleOpen"
      class="flex items-center gap-2 px-3 py-2 rounded-lg glass hover:bg-glass-hover transition-colors text-sm text-left max-w-[min(100vw-8rem,22rem)]"
    >
      <svg class="w-4 h-4 text-text-muted shrink-0" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z" clip-rule="evenodd" />
      </svg>
      <div class="min-w-0 flex-1">
        <div class="text-[10px] font-bold uppercase tracking-wider text-text-muted leading-tight">Date range</div>
        <div class="text-text-primary font-semibold leading-snug truncate" :title="label">{{ label }}</div>
        <div
          v-if="isCustom && customFrom && customTo"
          class="text-[11px] font-mono text-accent mt-0.5 tabular-nums"
        >
          {{ customFrom }} → {{ customTo }}
        </div>
      </div>
      <svg class="w-4 h-4 text-text-muted transition-transform shrink-0" :class="{ 'rotate-180': isOpen }" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
      </svg>
    </button>

    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 -translate-y-1 scale-95"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 -translate-y-1 scale-95"
    >
      <div
        v-if="isOpen"
        class="absolute top-full right-0 mt-2 w-[min(calc(100vw-2rem),22rem)] glass-card p-3 z-[60] shadow-xl border border-[var(--color-border-subtle)]"
        @click.stop
      >
        <!-- Picking instructions + live selection -->
        <div
          class="mb-3 rounded-xl px-3 py-2.5 border-2 border-accent/35 bg-accent/10"
          role="status"
        >
          <p class="text-[11px] font-bold uppercase tracking-wide text-accent mb-1">Custom range</p>
          <p v-if="!pickAnchor" class="text-sm text-text-primary font-medium">
            1st click: <span class="text-accent">start date</span> · 2nd click: <span class="text-accent">end date</span>
          </p>
          <p v-else class="text-sm text-text-primary font-medium">
            Start <span class="font-mono text-accent tabular-nums">{{ formatShort(pickAnchor) }}</span>
            — now click <span class="text-accent">end date</span>
          </p>
          <p v-if="isCustom && customFrom && customTo && !pickAnchor" class="text-xs font-mono text-text-secondary mt-1.5 tabular-nums">
            Active: {{ customFrom }} → {{ customTo }}
          </p>
        </div>

        <div class="text-[10px] font-bold uppercase tracking-wider text-text-muted px-1 mb-2">Presets</div>
        <div class="max-h-40 overflow-y-auto space-y-0.5 mb-3 pr-0.5">
          <div
            v-for="(preset, i) in presets"
            :key="i"
            @click="handleSelectPreset(i)"
            class="px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm"
            :class="
              !isCustom && i === selectedIndex
                ? 'bg-accent/15 text-accent-light font-medium'
                : 'hover:bg-[var(--color-glass-hover)] text-text-primary'
            "
          >
            {{ preset.label }}
          </div>
        </div>

        <div class="h-px bg-[var(--color-border-subtle)] my-3" />

        <div class="flex items-center justify-between gap-2 mb-2 px-0.5">
          <button
            type="button"
            class="p-1.5 rounded-lg hover:bg-[var(--color-glass-hover)] text-text-secondary"
            aria-label="Previous month"
            @click="shiftMonth(-1)"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>
          <span class="text-sm font-semibold text-text-primary">{{ monthTitle }}</span>
          <button
            type="button"
            class="p-1.5 rounded-lg hover:bg-[var(--color-glass-hover)] text-text-secondary"
            aria-label="Next month"
            @click="shiftMonth(1)"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>
        </div>

        <div class="grid grid-cols-7 gap-0.5 text-center text-[10px] font-semibold text-text-muted mb-1">
          <span v-for="d in weekDays" :key="d">{{ d }}</span>
        </div>

        <div class="grid grid-cols-7 gap-0.5">
          <template v-for="(week, wi) in calendarWeeks" :key="wi">
            <button
              v-for="(iso, di) in week"
              :key="`${wi}-${di}`"
              type="button"
              :disabled="!iso || isFutureDate(iso)"
              class="aspect-square max-h-9 rounded-lg text-xs font-medium transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
              :class="cellClass(iso)"
              @click="iso && onDayClick(iso)"
            >
              {{ iso ? Number(iso.slice(8, 10)) : '' }}
            </button>
          </template>
        </div>

        <button
          v-if="pickAnchor"
          type="button"
          class="mt-3 w-full py-2 text-xs text-text-muted hover:text-text-primary rounded-lg hover:bg-[var(--color-glass-hover)]"
          @click="pickAnchor = null"
        >
          Cancel current selection
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue';

const props = defineProps<{
  presets: Array<{ label: string; period: string; date: string }>;
  selectedIndex: number;
  label: string;
  isCustom: boolean;
  customFrom: string;
  customTo: string;
}>();

const emit = defineEmits<{
  select: [index: number];
  'custom-range': [payload: { from: string; to: string }];
}>();

const isOpen = ref(false);
const containerRef = ref<HTMLElement | null>(null);
const viewYear = ref(new Date().getFullYear());
const viewMonth = ref(new Date().getMonth());
const pickAnchor = ref<string | null>(null);

const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function isFutureDate(iso: string): boolean {
  return iso > todayISO();
}

const monthTitle = computed(() =>
  new Date(viewYear.value, viewMonth.value, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  })
);

const calendarWeeks = computed(() => {
  const y = viewYear.value;
  const m = viewMonth.value;
  const firstDow = new Date(y, m, 1).getDay();
  const dim = new Date(y, m + 1, 0).getDate();
  const weeks: (string | null)[][] = [];
  const row: (string | null)[] = [];
  for (let i = 0; i < firstDow; i++) row.push(null);
  for (let d = 1; d <= dim; d++) {
    const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    row.push(iso);
    if (row.length === 7) {
      weeks.push([...row]);
      row.length = 0;
    }
  }
  if (row.length) {
    while (row.length < 7) row.push(null);
    weeks.push(row);
  }
  return weeks;
});

function shiftMonth(delta: number) {
  let m = viewMonth.value + delta;
  let y = viewYear.value;
  while (m < 0) {
    m += 12;
    y -= 1;
  }
  while (m > 11) {
    m -= 12;
    y += 1;
  }
  viewMonth.value = m;
  viewYear.value = y;
}

function toggleOpen() {
  isOpen.value = !isOpen.value;
}


function handleSelectPreset(index: number) {
  emit('select', index);
  isOpen.value = false;
}

function onDayClick(iso: string) {
  if (isFutureDate(iso)) return;
  if (!pickAnchor.value) {
    pickAnchor.value = iso;
    return;
  }
  const a = pickAnchor.value;
  pickAnchor.value = null;
  const from = iso <= a ? iso : a;
  const to = iso >= a ? iso : a;
  emit('custom-range', { from, to });
  isOpen.value = false;
}

function formatShort(iso: string): string {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function cellClass(iso: string | null): string {
  if (!iso) return 'invisible pointer-events-none';
  const base = 'tabular-nums';
  const today = iso === todayISO();
  const anchor = pickAnchor.value;
  const cf = props.customFrom;
  const ct = props.customTo;

  if (isFutureDate(iso)) return `${base} text-text-muted`;

  if (anchor) {
    if (iso === anchor) return `${base} bg-accent text-white shadow-md ring-2 ring-accent/40`;
    return `${base} hover:bg-[var(--color-glass-hover)] text-text-primary`;
  }

  if (cf && ct && iso >= cf && iso <= ct) {
    const isStart = iso === cf;
    const isEnd = iso === ct;
    if (isStart && isEnd) return `${base} bg-accent text-white shadow-md`;
    if (isStart || isEnd) return `${base} bg-accent text-white shadow-sm`;
    return `${base} bg-accent/22 text-text-primary font-medium`;
  }

  let cls = `${base} text-text-primary hover:bg-[var(--color-glass-hover)]`;
  if (today) cls += ' ring-1 ring-inset ring-accent/50';
  return cls;
}

function handleClickOutside(e: MouseEvent) {
  if (containerRef.value && !containerRef.value.contains(e.target as Node)) {
    isOpen.value = false;
  }
}

watch(isOpen, (open) => {
  if (open) {
    pickAnchor.value = null;
    if (props.isCustom && props.customFrom) {
      const parts = props.customFrom.split('-').map(Number);
      viewYear.value = parts[0]!;
      viewMonth.value = parts[1]! - 1;
    } else {
      const d = new Date();
      viewYear.value = d.getFullYear();
      viewMonth.value = d.getMonth();
    }
    setTimeout(() => document.addEventListener('click', handleClickOutside), 0);
  } else {
    document.removeEventListener('click', handleClickOutside);
  }
});

onUnmounted(() => document.removeEventListener('click', handleClickOutside));
</script>
