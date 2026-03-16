import { defineStore } from 'pinia';
import { ref } from 'vue';
import { liveApi } from '@/api/live.api';
import type { LiveCounters, VisitorSummary } from '@/types/analytics';

export const useLiveStore = defineStore('live', () => {
  const counters = ref<LiveCounters | null>(null);
  const visitors = ref<VisitorSummary[]>([]);
  const loading = ref(false);

  let pollInterval: ReturnType<typeof setInterval> | null = null;

  async function fetchCounters(siteId: number) {
    try {
      counters.value = await liveApi.getCounters(siteId);
    } catch (err) {
      console.error('[Live Counters]', err);
    }
  }

  async function fetchVisitors(siteId: number, count = 20) {
    loading.value = true;
    try {
      visitors.value = await liveApi.getVisitors(siteId, count);
    } catch (err) {
      console.error('[Live Visitors]', err);
    } finally {
      loading.value = false;
    }
  }

  function startPolling(siteId: number, intervalMs = 15000) {
    stopPolling();
    fetchCounters(siteId);
    pollInterval = setInterval(() => fetchCounters(siteId), intervalMs);
  }

  function stopPolling() {
    if (pollInterval) {
      clearInterval(pollInterval);
      pollInterval = null;
    }
  }

  return { counters, visitors, loading, fetchCounters, fetchVisitors, startPolling, stopPolling };
});
