<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-text-primary">Pages</h1>
      <p class="text-sm text-text-muted mt-0.5">Top content for the selected site and date range.</p>
    </div>

    <div v-if="error" class="glass-card p-4 border-danger/30 bg-danger/5">
      <p class="text-danger text-sm">{{ error }}</p>
    </div>

    <TopPages :data="pages" :loading="loading" />

    <GlassCard title="All Pages">
      <template #header-action>
        <ExportButton :columns="columns" :data="(pages as any)" filename="pages" />
      </template>
      <LoadingSpinner v-if="loading" full-height />
      <DataTable v-else :columns="columns" :data="pages">
        <template #cell-path="{ value }">
          <span class="block max-w-[36rem] truncate">{{ value }}</span>
        </template>
        <template #cell-visits="{ value }">
          <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
        </template>
        <template #cell-hits="{ value }">
          <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
        </template>
      </DataTable>
    </GlassCard>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import TopPages from '@/components/dashboard/TopPages.vue';
import GlassCard from '@/components/shared/GlassCard.vue';
import DataTable from '@/components/shared/DataTable.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import ExportButton from '@/components/shared/ExportButton.vue';
import { useSitesStore } from '@/stores/sites.store';
import { useDateRange } from '@/composables/useDateRange';
import { analyticsApi } from '@/api/analytics.api';
import type { PageData } from '@/types/analytics';

const sitesStore = useSitesStore();
const { period, date } = useDateRange();

const pages = ref<PageData[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

const columns = [
  { key: 'path', label: 'Page' },
  { key: 'visits', label: 'Visits', align: 'right' as const },
  { key: 'hits', label: 'Hits', align: 'right' as const },
  { key: 'uniqueVisitors', label: 'Unique', align: 'right' as const },
  { key: 'bounceRate', label: 'Bounce Rate', align: 'right' as const },
  { key: 'avgTimeOnPage', label: 'Avg. Time', align: 'right' as const },
];

async function loadData() {
  if (!sitesStore.currentSiteId) {
    return;
  }

  loading.value = true;
  error.value = null;

  try {
    pages.value = await analyticsApi.getPages(sitesStore.currentSiteId, period.value, date.value, 50);
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
      || 'Failed to load page analytics';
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
