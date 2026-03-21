<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-text-primary">Locations</h1>
      <p class="text-sm text-text-muted mt-0.5">Where your visitors are coming from and which languages they use.</p>
    </div>

    <div v-if="analyticsStore.error" class="glass-card p-4 border-danger/30 bg-danger/5">
      <p class="text-danger text-sm">{{ analyticsStore.error }}</p>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <LocationMap :data="analyticsStore.countries" :loading="analyticsStore.loading" />
      <LanguagesChart :data="analyticsStore.languages" :loading="analyticsStore.loading" />
    </div>

    <GlassCard title="Country Breakdown">
      <LoadingSpinner v-if="analyticsStore.loading" full-height />
      <DataTable v-else :columns="countryColumns" :data="analyticsStore.countries">
        <template #cell-country="{ row }">
          <span>{{ countryFlag(String(row.code)) }} {{ row.country }}</span>
        </template>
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

<script setup lang="ts">
import { onMounted, watch } from 'vue';
import LocationMap from '@/components/dashboard/LocationMap.vue';
import LanguagesChart from '@/components/dashboard/LanguagesChart.vue';
import GlassCard from '@/components/shared/GlassCard.vue';
import DataTable from '@/components/shared/DataTable.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import { useSitesStore } from '@/stores/sites.store';
import { useAnalyticsStore } from '@/stores/analytics.store';
import { useDateRange } from '@/composables/useDateRange';

const sitesStore = useSitesStore();
const analyticsStore = useAnalyticsStore();
const { period, date, seriesPeriod, seriesDate } = useDateRange();

const countryColumns = [
  { key: 'country', label: 'Country' },
  { key: 'visits', label: 'Visits', align: 'right' as const },
  { key: 'uniqueVisitors', label: 'Unique', align: 'right' as const },
];

function countryFlag(code: string): string {
  if (!code || code.length !== 2) return '';
  const points = [...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65);
  return String.fromCodePoint(...points);
}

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
