import { api } from './client';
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
interface ApiResponse<T> {
  data: T;
  timestamp: string;
}

function buildQuery(period: string, date: string, segment?: string) {
  const params: Record<string, string> = { period, date };
  if (segment) params.segment = segment;
  return params;
}

export const analyticsApi = {
  async getSummary(siteId: number, period: string, date: string, segment?: string): Promise<AnalyticsSummary> {
    const { data } = await api.get<ApiResponse<AnalyticsSummary>>(
      `/analytics/${siteId}/summary`,
      { params: buildQuery(period, date, segment) }
    );
    return data.data;
  },

  async getSeries(siteId: number, period: string, date: string, segment?: string): Promise<TimeSeriesPoint[]> {
    const { data } = await api.get<ApiResponse<TimeSeriesPoint[]>>(
      `/analytics/${siteId}/summary/series`,
      { params: buildQuery(period, date, segment) }
    );
    return data.data;
  },

  async getPages(siteId: number, period: string, date: string, limit = 20): Promise<PageData[]> {
    const { data } = await api.get<ApiResponse<PageData[]>>(
      `/analytics/${siteId}/pages`,
      { params: { ...buildQuery(period, date), limit: String(limit) } }
    );
    return data.data;
  },

  async getReferrers(siteId: number, period: string, date: string): Promise<ReferrerData[]> {
    const { data } = await api.get<ApiResponse<ReferrerData[]>>(
      `/analytics/${siteId}/referrers`,
      { params: buildQuery(period, date) }
    );
    return data.data;
  },

  async getCountries(siteId: number, period: string, date: string): Promise<CountryData[]> {
    const { data } = await api.get<ApiResponse<CountryData[]>>(
      `/analytics/${siteId}/countries`,
      { params: buildQuery(period, date) }
    );
    return data.data;
  },

  async getDevices(siteId: number, period: string, date: string): Promise<DeviceData[]> {
    const { data } = await api.get<ApiResponse<DeviceData[]>>(
      `/analytics/${siteId}/devices`,
      { params: buildQuery(period, date) }
    );
    return data.data;
  },

  async getBrowsers(siteId: number, period: string, date: string): Promise<BrowserData[]> {
    const { data } = await api.get<ApiResponse<BrowserData[]>>(
      `/analytics/${siteId}/browsers`,
      { params: buildQuery(period, date) }
    );
    return data.data;
  },

  async getLanguages(siteId: number, period: string, date: string): Promise<LanguageData[]> {
    const { data } = await api.get<ApiResponse<LanguageData[]>>(
      `/analytics/${siteId}/languages`,
      { params: buildQuery(period, date) }
    );
    return data.data;
  },
};
