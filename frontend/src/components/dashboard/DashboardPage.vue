<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-text-primary">Dashboard</h1>
        <p class="text-sm text-text-muted mt-0.5">Overview of your website analytics</p>
      </div>
    </div>

    <div v-if="analyticsStore.error" class="glass-card p-4 border-danger/30 bg-danger/5">
      <p class="text-danger text-sm">{{ analyticsStore.error }}</p>
    </div>

    <!-- Metric Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <MetricCard
        label="Visitors"
        :value="analyticsStore.summary?.visitors ?? 0"
        :subtitle="`${analyticsStore.summary?.uniqueVisitors ?? 0} unique`"
      >
        <template #icon>
          <svg class="w-4 h-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
          </svg>
        </template>
      </MetricCard>

      <MetricCard
        label="Pageviews"
        :value="analyticsStore.summary?.pageviews ?? 0"
        :subtitle="`${analyticsStore.summary?.avgActionsPerVisit?.toFixed(1) ?? '0'} per visit`"
      >
        <template #icon>
          <svg class="w-4 h-4 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </template>
      </MetricCard>

      <MetricCard
        label="Bounce Rate"
        :value="analyticsStore.summary?.bounceRate ?? '0%'"
        format="raw"
      >
        <template #icon>
          <svg class="w-4 h-4 text-warning" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
          </svg>
        </template>
      </MetricCard>

      <MetricCard
        label="Avg. Duration"
        :value="analyticsStore.summary?.avgVisitDuration ?? 0"
        format="duration"
      >
        <template #icon>
          <svg class="w-4 h-4 text-accent-light" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </template>
      </MetricCard>
    </div>

    <!-- Visitors Chart -->
    <VisitorsChart :data="analyticsStore.series" :loading="analyticsStore.loading" />

    <!-- Three-column grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <TopPages :data="analyticsStore.pages" :loading="analyticsStore.loading" />
      <TrafficSources :data="analyticsStore.referrers" :loading="analyticsStore.loading" />
      <DevicesBreakdown :data="analyticsStore.devices" :loading="analyticsStore.loading" />
    </div>

    <!-- Two-column grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <LocationMap :data="analyticsStore.countries" :loading="analyticsStore.loading" />
      <LanguagesChart :data="analyticsStore.languages" :loading="analyticsStore.loading" />
      <RealtimeCounter :counters="liveStore.counters" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { watch, onMounted, onUnmounted } from 'vue';
import { useAnalyticsStore } from '@/stores/analytics.store';
import { useSitesStore } from '@/stores/sites.store';
import { useLiveStore } from '@/stores/live.store';
import { useDateRange } from '@/composables/useDateRange';
import MetricCard from './MetricCard.vue';
import VisitorsChart from './VisitorsChart.vue';
import TopPages from './TopPages.vue';
import TrafficSources from './TrafficSources.vue';
import DevicesBreakdown from './DevicesBreakdown.vue';
import LocationMap from './LocationMap.vue';
import LanguagesChart from './LanguagesChart.vue';
import RealtimeCounter from './RealtimeCounter.vue';

const analyticsStore = useAnalyticsStore();
const sitesStore = useSitesStore();
const liveStore = useLiveStore();
const { period, date, seriesPeriod, seriesDate } = useDateRange();

function loadData() {
  const siteId = sitesStore.currentSiteId;
  if (!siteId) return;
  analyticsStore.fetchAll(siteId, period.value, date.value, false, {
    period: seriesPeriod.value,
    date: seriesDate.value,
  });
  liveStore.startPolling(siteId);
}

onMounted(() => {
  if (sitesStore.currentSiteId) loadData();
});

onUnmounted(() => {
  liveStore.stopPolling();
});

watch(() => sitesStore.currentSiteId, (newId) => {
  if (newId) loadData();
});

watch([period, date], () => {
  if (sitesStore.currentSiteId) loadData();
});
</script>
