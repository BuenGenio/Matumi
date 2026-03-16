<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-text-primary">Realtime</h1>
      <p class="text-sm text-text-muted mt-0.5">Live visitor activity and the latest visits from Matomo.</p>
    </div>

    <RealtimeCounter :counters="liveStore.counters" />

    <GlassCard title="Recent Visitors">
      <LoadingSpinner v-if="liveStore.loading" full-height />
      <DataTable v-else :columns="columns" :data="liveStore.visitors">
        <template #cell-lastActionTime="{ value }">
          <span class="tabular-nums text-text-secondary">{{ value }}</span>
        </template>
        <template #cell-country="{ row }">
          <span>{{ row.city ? `${row.city}, ${row.country}` : row.country }}</span>
        </template>
        <template #cell-totalActions="{ value }">
          <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
        </template>
        <template #cell-totalPageViews="{ value }">
          <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
        </template>
      </DataTable>
    </GlassCard>
  </div>
</template>

<script setup lang="ts">
import { watch, onMounted, onUnmounted } from 'vue';
import RealtimeCounter from '@/components/dashboard/RealtimeCounter.vue';
import GlassCard from '@/components/shared/GlassCard.vue';
import DataTable from '@/components/shared/DataTable.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import { useSitesStore } from '@/stores/sites.store';
import { useLiveStore } from '@/stores/live.store';

const sitesStore = useSitesStore();
const liveStore = useLiveStore();

const columns = [
  { key: 'lastActionTime', label: 'Last Seen' },
  { key: 'country', label: 'Location' },
  { key: 'browser', label: 'Browser' },
  { key: 'device', label: 'Device' },
  { key: 'totalActions', label: 'Actions', align: 'right' as const },
  { key: 'totalPageViews', label: 'Pageviews', align: 'right' as const },
];

async function loadData() {
  if (!sitesStore.currentSiteId) {
    return;
  }

  await Promise.all([
    liveStore.fetchCounters(sitesStore.currentSiteId),
    liveStore.fetchVisitors(sitesStore.currentSiteId, 30),
  ]);
  liveStore.startPolling(sitesStore.currentSiteId);
}

onMounted(loadData);

onUnmounted(() => {
  liveStore.stopPolling();
});

watch(() => sitesStore.currentSiteId, () => {
  loadData();
});
</script>
