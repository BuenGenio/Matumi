<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-text-primary">Events</h1>
      <p class="text-sm text-text-muted mt-0.5">Custom event tracking for the selected site and date range.</p>
    </div>

    <div v-if="error" class="glass-card p-4 border-danger/30 bg-danger/5">
      <p class="text-danger text-sm">{{ error }}</p>
    </div>

    <GlassCard>
      <div class="flex gap-1 mb-4">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          class="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          :class="activeTab === tab.id ? 'bg-accent/15 text-accent-light' : 'text-text-secondary hover:text-text-primary hover:bg-[var(--color-glass-hover)]'"
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>
      <LoadingSpinner v-if="loading" full-height />
      <DataTable v-else :columns="columns" :data="tableData">
        <template #cell-events="{ value }">
          <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
        </template>
        <template #cell-visits="{ value }">
          <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
        </template>
        <template #cell-uniqueVisitors="{ value }">
          <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
        </template>
        <template #cell-avgValue="{ value }">
          <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
        </template>
      </DataTable>
    </GlassCard>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue';
import GlassCard from '@/components/shared/GlassCard.vue';
import DataTable from '@/components/shared/DataTable.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import { useSitesStore } from '@/stores/sites.store';
import { useDateRange } from '@/composables/useDateRange';
import { eventsApi } from '@/api/events.api';
import type { EventRow } from '@/api/events.api';

const sitesStore = useSitesStore();
const { period, date } = useDateRange();

const activeTab = ref<'categories' | 'actions' | 'names'>('categories');
const tabs = [
  { id: 'categories' as const, label: 'Categories' },
  { id: 'actions' as const, label: 'Actions' },
  { id: 'names' as const, label: 'Names' },
];

const categories = ref<EventRow[]>([]);
const actions = ref<EventRow[]>([]);
const names = ref<EventRow[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

const tableData = computed(() => {
  if (activeTab.value === 'categories') return categories.value;
  if (activeTab.value === 'actions') return actions.value;
  return names.value;
});

const columns = [
  { key: 'label', label: 'Label' },
  { key: 'events', label: 'Events', align: 'right' as const },
  { key: 'visits', label: 'Visits', align: 'right' as const },
  { key: 'uniqueVisitors', label: 'Unique', align: 'right' as const },
  { key: 'avgValue', label: 'Avg Value', align: 'right' as const },
];

async function loadData() {
  if (!sitesStore.currentSiteId) {
    return;
  }

  loading.value = true;
  error.value = null;

  try {
    const [cats, acts, nms] = await Promise.all([
      eventsApi.getCategories(sitesStore.currentSiteId, period.value, date.value),
      eventsApi.getActions(sitesStore.currentSiteId, period.value, date.value),
      eventsApi.getNames(sitesStore.currentSiteId, period.value, date.value),
    ]);
    categories.value = cats;
    actions.value = acts;
    names.value = nms;
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
      || 'Failed to load event analytics';
  } finally {
    loading.value = false;
  }
}

onMounted(loadData);

watch(() => sitesStore.currentSiteId, () => {
  loadData();
});

watch([period, date], () => {
  loadData();
});
</script>
