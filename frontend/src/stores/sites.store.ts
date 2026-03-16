import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { sitesApi } from '@/api/sites.api';
import type { Site, CreateSitePayload, UpdateSitePayload, TrackingCode } from '@/types/site';

export const useSitesStore = defineStore('sites', () => {
  const sites = ref<Site[]>([]);
  const selectedSiteId = ref<number | null>(
    typeof window !== 'undefined'
      ? JSON.parse(localStorage.getItem('matumi_site') || 'null')
      : null
  );
  const loading = ref(false);
  const saving = ref(false);
  const error = ref<string | null>(null);

  const trackingCode = ref<TrackingCode | null>(null);
  const trackingCodeLoading = ref(false);

  const timezones = ref<Record<string, Record<string, string>>>({});
  const currencies = ref<Record<string, string>>({});

  const selectedSite = computed(() =>
    sites.value.find((s) => s.id === selectedSiteId.value) ?? sites.value[0] ?? null
  );

  const currentSiteId = computed(() => selectedSite.value?.id ?? null);

  async function fetchSites() {
    loading.value = true;
    error.value = null;
    try {
      sites.value = await sitesApi.getAll();
      if (!selectedSiteId.value && sites.value.length > 0) {
        selectSite(sites.value[0].id);
      }
    } catch (err: any) {
      error.value = err?.response?.data?.error || 'Failed to fetch sites';
    } finally {
      loading.value = false;
    }
  }

  function selectSite(id: number) {
    selectedSiteId.value = id;
    if (typeof window !== 'undefined') {
      localStorage.setItem('matumi_site', String(id));
    }
  }

  async function createSite(payload: CreateSitePayload): Promise<Site> {
    saving.value = true;
    error.value = null;
    try {
      const site = await sitesApi.create(payload);
      sites.value.push(site);
      selectSite(site.id);
      return site;
    } catch (err: any) {
      error.value = err?.response?.data?.error || 'Failed to create site';
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function updateSite(id: number, payload: UpdateSitePayload): Promise<Site> {
    saving.value = true;
    error.value = null;
    try {
      const updated = await sitesApi.update(id, payload);
      const idx = sites.value.findIndex((s) => s.id === id);
      if (idx !== -1) sites.value[idx] = updated;
      return updated;
    } catch (err: any) {
      error.value = err?.response?.data?.error || 'Failed to update site';
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function deleteSite(id: number) {
    saving.value = true;
    error.value = null;
    try {
      await sitesApi.remove(id);
      sites.value = sites.value.filter((s) => s.id !== id);
      if (selectedSiteId.value === id && sites.value.length > 0) {
        selectSite(sites.value[0].id);
      }
    } catch (err: any) {
      error.value = err?.response?.data?.error || 'Failed to delete site';
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function fetchTrackingCode(id: number, options?: Parameters<typeof sitesApi.getTrackingCode>[1]) {
    trackingCodeLoading.value = true;
    try {
      trackingCode.value = await sitesApi.getTrackingCode(id, options);
    } catch (err: any) {
      error.value = err?.response?.data?.error || 'Failed to fetch tracking code';
    } finally {
      trackingCodeLoading.value = false;
    }
  }

  async function fetchTimezones() {
    if (Object.keys(timezones.value).length) return;
    try {
      timezones.value = await sitesApi.getTimezones();
    } catch { /* non-critical */ }
  }

  async function fetchCurrencies() {
    if (Object.keys(currencies.value).length) return;
    try {
      currencies.value = await sitesApi.getCurrencies();
    } catch { /* non-critical */ }
  }

  return {
    sites, selectedSiteId, selectedSite, currentSiteId,
    loading, saving, error,
    trackingCode, trackingCodeLoading,
    timezones, currencies,
    fetchSites, selectSite,
    createSite, updateSite, deleteSite,
    fetchTrackingCode, fetchTimezones, fetchCurrencies,
  };
});
