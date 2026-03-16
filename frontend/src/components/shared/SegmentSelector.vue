<template>
  <div class="relative" ref="containerRef">
    <button
      @click="isOpen = !isOpen"
      class="flex items-center gap-2 px-3 py-2 rounded-lg glass hover:bg-glass-hover transition-colors text-sm"
    >
      <svg class="w-3.5 h-3.5 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
      </svg>
      <span class="text-text-primary font-medium max-w-[140px] truncate">
        {{ activeSegment ? activeSegment.name : 'All visitors' }}
      </span>
      <svg class="w-3.5 h-3.5 text-text-muted transition-transform" :class="{ 'rotate-180': isOpen }" viewBox="0 0 20 20" fill="currentColor">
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
      <div v-if="isOpen" class="absolute top-full left-0 mt-1 w-64 glass-card p-2 z-50">
        <div
          @click="selectSegment(null)"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors"
          :class="!activeSegmentId ? 'bg-accent/15 text-accent-light' : 'hover:bg-[var(--color-glass-hover)] text-text-primary'"
        >
          <div class="w-1.5 h-1.5 rounded-full" :class="!activeSegmentId ? 'bg-accent' : 'bg-text-muted'" />
          <span class="text-sm font-medium">All visitors</span>
        </div>
        <div
          v-for="seg in segments"
          :key="seg.id"
          @click="selectSegment(seg)"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors"
          :class="seg.id === activeSegmentId ? 'bg-accent/15 text-accent-light' : 'hover:bg-[var(--color-glass-hover)] text-text-primary'"
        >
          <div class="w-1.5 h-1.5 rounded-full" :class="seg.id === activeSegmentId ? 'bg-accent' : 'bg-text-muted'" />
          <div class="min-w-0">
            <div class="text-sm font-medium truncate">{{ seg.name }}</div>
          </div>
        </div>
        <div v-if="segments.length === 0 && !loading" class="px-3 py-4 text-center text-text-muted text-xs">
          No segments defined
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { segmentsApi } from '@/api/segments.api';
import type { Segment } from '@/api/segments.api';
import { useSitesStore } from '@/stores/sites.store';

const STORAGE_KEY = 'matumi_segment';

const sitesStore = useSitesStore();
const isOpen = ref(false);
const containerRef = ref<HTMLElement | null>(null);
const segments = ref<Segment[]>([]);
const loading = ref(false);

const stored = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
const activeSegmentId = ref<number | null>(stored ? Number(stored) : null);
const activeSegment = ref<Segment | null>(null);

const emit = defineEmits<{ change: [segment: string | undefined] }>();

function selectSegment(seg: Segment | null) {
  activeSegmentId.value = seg?.id ?? null;
  activeSegment.value = seg;
  isOpen.value = false;
  if (typeof window !== 'undefined') {
    if (seg) localStorage.setItem(STORAGE_KEY, String(seg.id));
    else localStorage.removeItem(STORAGE_KEY);
  }
  emit('change', seg?.definition);
}

async function loadSegments() {
  loading.value = true;
  try {
    segments.value = await segmentsApi.getAll(sitesStore.currentSiteId ?? undefined);
    if (activeSegmentId.value) {
      activeSegment.value = segments.value.find((s) => s.id === activeSegmentId.value) ?? null;
      if (!activeSegment.value) activeSegmentId.value = null;
    }
  } catch { /* non-critical */ }
  finally { loading.value = false; }
}

function handleClickOutside(e: MouseEvent) {
  if (containerRef.value && !containerRef.value.contains(e.target as Node)) {
    isOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
  loadSegments();
});
onUnmounted(() => document.removeEventListener('click', handleClickOutside));

watch(() => sitesStore.currentSiteId, loadSegments);
</script>
