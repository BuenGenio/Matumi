import { onMounted, onUnmounted, watch } from 'vue';
import { useLiveStore } from '@/stores/live.store';
import { useSitesStore } from '@/stores/sites.store';

export function useRealtime(intervalMs = 15000) {
  const liveStore = useLiveStore();
  const sitesStore = useSitesStore();

  function start() {
    const siteId = sitesStore.currentSiteId;
    if (siteId) {
      liveStore.startPolling(siteId, intervalMs);
    }
  }

  onMounted(start);

  watch(() => sitesStore.currentSiteId, (newId) => {
    if (newId) {
      liveStore.startPolling(newId, intervalMs);
    }
  });

  onUnmounted(() => {
    liveStore.stopPolling();
  });

  return { counters: liveStore.counters };
}
