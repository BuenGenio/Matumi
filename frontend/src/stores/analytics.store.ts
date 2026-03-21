import { defineStore } from 'pinia';
import { ref } from 'vue';
import { analyticsApi } from '@/api/analytics.api';
import type {
  AnalyticsSummary,
  TimeSeriesPoint,
  PageData,
  ReferrerData,
  CountryData,
  DeviceData,
  BrowserData,
  LanguageData,
} from '@/types/analytics';

export const useAnalyticsStore = defineStore('analytics', () => {
  const summary = ref<AnalyticsSummary | null>(null);
  const series = ref<TimeSeriesPoint[]>([]);
  const pages = ref<PageData[]>([]);
  const referrers = ref<ReferrerData[]>([]);
  const countries = ref<CountryData[]>([]);
  const devices = ref<DeviceData[]>([]);
  const browsers = ref<BrowserData[]>([]);
  const languages = ref<LanguageData[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchAll(
    siteId: number,
    period: string,
    date: string,
    bustCache = false,
    seriesQuery?: { period: string; date: string }
  ) {
    loading.value = true;
    error.value = null;

    const seriesPeriod = seriesQuery?.period
      ?? (period === 'range' ? 'day' : period);
    const seriesDate = seriesQuery?.date
      ?? (period === 'range' ? date : period === 'day' ? 'last30' : 'last12');

    try {
      const opts = bustCache ? { headers: { 'Cache-Control': 'no-cache' } } : undefined;
      const results = await Promise.allSettled([
        analyticsApi.getSummary(siteId, period, date, undefined, opts),
        analyticsApi.getSeries(siteId, seriesPeriod, seriesDate, undefined, opts),
        analyticsApi.getPages(siteId, period, date, 20, opts),
        analyticsApi.getReferrers(siteId, period, date, opts),
        analyticsApi.getCountries(siteId, period, date, opts),
        analyticsApi.getDevices(siteId, period, date, opts),
        analyticsApi.getBrowsers(siteId, period, date, opts),
        analyticsApi.getLanguages(siteId, period, date, opts),
      ]);

      if (results[0].status === 'fulfilled') summary.value = results[0].value;
      if (results[1].status === 'fulfilled') series.value = results[1].value;
      if (results[2].status === 'fulfilled') pages.value = results[2].value;
      if (results[3].status === 'fulfilled') referrers.value = results[3].value;
      if (results[4].status === 'fulfilled') countries.value = results[4].value;
      if (results[5].status === 'fulfilled') devices.value = results[5].value;
      if (results[6].status === 'fulfilled') browsers.value = results[6].value;
      if (results[7].status === 'fulfilled') languages.value = results[7].value;

      const failures = results.filter((r) => r.status === 'rejected');
      if (failures.length === results.length) {
        error.value = 'Failed to load analytics data';
      }
    } catch (err) {
      error.value = 'Failed to load analytics data';
      console.error('[Analytics Store]', err);
    } finally {
      loading.value = false;
    }
  }

  return { summary, series, pages, referrers, countries, devices, browsers, languages, loading, error, fetchAll };
});
