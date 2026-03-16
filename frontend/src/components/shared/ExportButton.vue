<template>
  <div class="relative" ref="containerRef">
    <button
      @click="isOpen = !isOpen"
      class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-[var(--color-glass-hover)] transition-colors"
    >
      <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
      </svg>
      Export
    </button>

    <Transition
      enter-active-class="transition duration-100 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition duration-75 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div v-if="isOpen" class="absolute top-full right-0 mt-1 glass-card p-1 z-50 w-32">
        <button
          @click="handleExport('csv')"
          class="w-full text-left px-3 py-2 rounded-lg text-xs text-text-primary hover:bg-[var(--color-glass-hover)] transition-colors"
        >
          Export CSV
        </button>
        <button
          @click="handleExport('json')"
          class="w-full text-left px-3 py-2 rounded-lg text-xs text-text-primary hover:bg-[var(--color-glass-hover)] transition-colors"
        >
          Export JSON
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useDataExport } from '@/composables/useDataExport';

const props = defineProps<{
  columns: Array<{ key: string; label: string }>;
  data: Record<string, unknown>[];
  filename?: string;
}>();

const { exportCSV, exportJSON } = useDataExport();
const isOpen = ref(false);
const containerRef = ref<HTMLElement | null>(null);

function handleExport(format: 'csv' | 'json') {
  const base = props.filename || 'export';
  if (format === 'csv') {
    exportCSV(props.columns, props.data, `${base}.csv`);
  } else {
    exportJSON(props.data, `${base}.json`);
  }
  isOpen.value = false;
}

function handleClickOutside(e: MouseEvent) {
  if (containerRef.value && !containerRef.value.contains(e.target as Node)) {
    isOpen.value = false;
  }
}

onMounted(() => document.addEventListener('click', handleClickOutside));
onUnmounted(() => document.removeEventListener('click', handleClickOutside));
</script>
