<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-text-primary">Devices</h1>
      <p class="text-sm text-text-muted mt-0.5">Device and browser usage for the selected site and date range.</p>
    </div>

    <div v-if="analyticsStore.error" class="glass-card p-4 border-danger/30 bg-danger/5">
      <p class="text-danger text-sm">{{ analyticsStore.error }}</p>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <DevicesBreakdown :data="analyticsStore.devices" :loading="analyticsStore.loading" />

      <GlassCard title="Browser Breakdown">
        <LoadingSpinner v-if="analyticsStore.loading" full-height />
        <DataTable v-else :columns="browserColumns" :data="analyticsStore.browsers">
          <template #cell-visits="{ value }">
            <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
          </template>
        </DataTable>
      </GlassCard>
    </div>

    <GlassCard title="Device Breakdown Table">
      <LoadingSpinner v-if="analyticsStore.loading" full-height />
      <DataTable v-else :columns="deviceColumns" :data="analyticsStore.devices">
        <template #cell-visits="{ value }">
          <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
        </template>
        <template #cell-percentage="{ value }">
          <span class="tabular-nums">{{ value }}%</span>
        </template>
      </DataTable>
    </GlassCard>
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue';
import DevicesBreakdown from '@/components/dashboard/DevicesBreakdown.vue';
import GlassCard from '@/components/shared/GlassCard.vue';
import DataTable from '@/components/shared/DataTable.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import { useSitesStore } from '@/stores/sites.store';
import { useAnalyticsStore } from '@/stores/analytics.store';
import { useDateRange } from '@/composables/useDateRange';

const sitesStore = useSitesStore();
const analyticsStore = useAnalyticsStore();
const { period, date, seriesPeriod, seriesDate } = useDateRange();

const browserColumns = [
  { key: 'name', label: 'Browser' },
  { key: 'visits', label: 'Visits', align: 'right' as const },
];

const deviceColumns = [
  { key: 'type', label: 'Device' },
  { key: 'visits', label: 'Visits', align: 'right' as const },
  { key: 'percentage', label: 'Share', align: 'right' as const },
];

function loadData() {
  if (!sitesStore.currentSiteId) {
    return;
  }

  analyticsStore.fetchAll(sitesStore.currentSiteId, period.value, date.value, false, {
    period: seriesPeriod.value,
    date: seriesDate.value,
  });
}

onMounted(loadData);

watch(() => sitesStore.currentSiteId, loadData);
watch([period, date], loadData);
</script>
