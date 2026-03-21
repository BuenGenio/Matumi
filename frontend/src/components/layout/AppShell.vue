<template>
  <div class="flex min-h-screen">
    <Sidebar :is-open="sidebarOpen" @close="sidebarOpen = false" />

    <div class="flex-1 flex flex-col min-w-0">
      <TopBar @toggle-sidebar="sidebarOpen = !sidebarOpen" />

      <div
        class="shrink-0 px-6 py-2 border-b border-[var(--color-border-subtle)] bg-gradient-to-r from-accent/8 via-[var(--color-surface-soft)] to-accent/5 flex flex-wrap items-center gap-x-4 gap-y-1"
        aria-live="polite"
      >
        <span class="text-[10px] font-bold uppercase tracking-[0.12em] text-text-muted">Active range</span>
        <span class="text-sm font-semibold text-text-primary">{{ rangeBannerLabel }}</span>
        <span
          v-if="rangeBannerCustom"
          class="text-[11px] font-mono font-medium text-accent tabular-nums px-2.5 py-1 rounded-lg bg-accent/12 border border-accent/30 shadow-sm"
        >
          {{ rangeBannerMono }}
        </span>
      </div>

      <main class="flex-1 p-6 min-h-0">
        <RouterView v-slot="{ Component }">
          <Transition name="page-frost" mode="out-in">
            <div :key="route.path" class="page-transition-shell">
              <component :is="Component" />
            </div>
          </Transition>
        </RouterView>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { RouterView, useRoute } from 'vue-router';
import Sidebar from './Sidebar.vue';
import TopBar from './TopBar.vue';
import { useSitesStore } from '@/stores/sites.store';
import { useDateRange } from '@/composables/useDateRange';

const route = useRoute();
const dateRange = useDateRange();
const rangeBannerLabel = computed(() => dateRange.label.value);
const rangeBannerCustom = computed(
  () => dateRange.isCustom.value && dateRange.customFrom.value && dateRange.customTo.value
);
const rangeBannerMono = computed(() =>
  dateRange.customFrom.value && dateRange.customTo.value
    ? `${dateRange.customFrom.value} → ${dateRange.customTo.value}`
    : ''
);
const sidebarOpen = ref(false);

const sitesStore = useSitesStore();

onMounted(() => {
  sitesStore.fetchSites();
});
</script>
