<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-text-primary">Retention</h1>
      <p class="text-sm text-text-muted mt-0.5">Visit frequency, recency, duration and pages per visit.</p>
    </div>

    <div v-if="error" class="glass-card p-4 border-danger/30 bg-danger/5">
      <p class="text-danger text-sm">{{ error }}</p>
    </div>

    <div v-if="!sitesStore.currentSiteId" class="glass-card p-12 text-center">
      <p class="text-text-muted text-sm">Select a site to view retention analytics.</p>
    </div>

    <template v-else>
      <LoadingSpinner v-if="loading" full-height />

      <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard title="Visit Frequency">
          <DataTable :columns="visitFrequencyColumns" :data="visitFrequency">
            <template #cell-visits="{ value }">
              <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
            </template>
            <template #cell-uniqueVisitors="{ value }">
              <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
            </template>
          </DataTable>
        </GlassCard>

        <GlassCard title="Days Since Last Visit">
          <DataTable :columns="daysSinceLastColumns" :data="daysSinceLast">
            <template #cell-visits="{ value }">
              <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
            </template>
            <template #cell-uniqueVisitors="{ value }">
              <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
            </template>
          </DataTable>
        </GlassCard>

        <GlassCard title="Visit Duration">
          <DataTable :columns="visitDurationColumns" :data="visitDuration">
            <template #cell-visits="{ value }">
              <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
            </template>
            <template #cell-uniqueVisitors="{ value }">
              <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
            </template>
          </DataTable>
        </GlassCard>

        <GlassCard title="Pages Per Visit">
          <DataTable :columns="pagesPerVisitColumns" :data="pagesPerVisit">
            <template #cell-visits="{ value }">
              <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
            </template>
            <template #cell-uniqueVisitors="{ value }">
              <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
            </template>
          </DataTable>
        </GlassCard>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { retentionApi } from '@/api/retention.api';
import type { BucketRow } from '@/api/retention.api';
import GlassCard from '@/components/shared/GlassCard.vue';
import DataTable from '@/components/shared/DataTable.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import { useSitesStore } from '@/stores/sites.store';
import { useDateRange } from '@/composables/useDateRange';

const sitesStore = useSitesStore();
const { period, date } = useDateRange();

const loading = ref(false);
const error = ref<string | null>(null);
const visitFrequency = ref<BucketRow[]>([]);
const daysSinceLast = ref<BucketRow[]>([]);
const visitDuration = ref<BucketRow[]>([]);
const pagesPerVisit = ref<BucketRow[]>([]);

const baseColumns = [
  { key: 'visits', label: 'Visitors', align: 'right' as const },
  { key: 'uniqueVisitors', label: 'Unique', align: 'right' as const },
];

const visitFrequencyColumns = [
  { key: 'label', label: 'Visits' },
  ...baseColumns,
];

const daysSinceLastColumns = [
  { key: 'label', label: 'Days' },
  ...baseColumns,
];

const visitDurationColumns = [
  { key: 'label', label: 'Duration' },
  ...baseColumns,
];

const pagesPerVisitColumns = [
  { key: 'label', label: 'Pages' },
  ...baseColumns,
];

async function loadData() {
  const siteId = sitesStore.currentSiteId;
  if (!siteId) return;

  loading.value = true;
  error.value = null;
  visitFrequency.value = [];
  daysSinceLast.value = [];
  visitDuration.value = [];
  pagesPerVisit.value = [];

  const p = period.value;
  const d = date.value;

  const results = await Promise.allSettled([
    retentionApi.getVisitFrequency(siteId, p, d),
    retentionApi.getDaysSinceLast(siteId, p, d),
    retentionApi.getVisitDuration(siteId, p, d),
    retentionApi.getPagesPerVisit(siteId, p, d),
  ]);

  const [freq, days, duration, pages] = results;

  if (freq.status === 'fulfilled') visitFrequency.value = freq.value;
  else error.value = freq.reason?.message || 'Failed to load visit frequency';

  if (days.status === 'fulfilled') daysSinceLast.value = days.value;
  else if (!error.value) error.value = days.reason?.message || 'Failed to load days since last';

  if (duration.status === 'fulfilled') visitDuration.value = duration.value;
  else if (!error.value) error.value = duration.reason?.message || 'Failed to load visit duration';

  if (pages.status === 'fulfilled') pagesPerVisit.value = pages.value;
  else if (!error.value) error.value = pages.reason?.message || 'Failed to load pages per visit';

  loading.value = false;
}

onMounted(loadData);
watch(() => sitesStore.currentSiteId, loadData);
watch([period, date], loadData);
</script>
