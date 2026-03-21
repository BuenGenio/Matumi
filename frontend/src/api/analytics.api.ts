import { api } from './client';
import type { AxiosRequestConfig } from 'axios';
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

function merge(base: AxiosRequestConfig, extra?: AxiosRequestConfig): AxiosRequestConfig {
  if (!extra) return base;
  return { ...base, headers: { ...base.headers, ...extra.headers } };
}

export const analyticsApi = {
  async getSummary(siteId: number, period: string, date: string, segment?: string, opts?: AxiosRequestConfig): Promise<AnalyticsSummary> {
    const { data } = await api.get<ApiResponse<AnalyticsSummary>>(
      `/analytics/${siteId}/summary`,
      merge({ params: buildQuery(period, date, segment) }, opts)
    );
    return data.data;
  },

  async getSeries(siteId: number, period: string, date: string, segment?: string, opts?: AxiosRequestConfig): Promise<TimeSeriesPoint[]> {
    const { data } = await api.get<ApiResponse<TimeSeriesPoint[]>>(
      `/analytics/${siteId}/summary/series`,
      merge({ params: buildQuery(period, date, segment) }, opts)
    );
    return data.data;
  },

  async getPages(siteId: number, period: string, date: string, limit = 20, opts?: AxiosRequestConfig): Promise<PageData[]> {
    const { data } = await api.get<ApiResponse<PageData[]>>(
      `/analytics/${siteId}/pages`,
      merge({ params: { ...buildQuery(period, date), limit: String(limit) } }, opts)
    );
    return data.data;
  },

  async getReferrers(siteId: number, period: string, date: string, opts?: AxiosRequestConfig): Promise<ReferrerData[]> {
    const { data } = await api.get<ApiResponse<ReferrerData[]>>(
      `/analytics/${siteId}/referrers`,
      merge({ params: buildQuery(period, date) }, opts)
    );
    return data.data;
  },

  async getCountries(siteId: number, period: string, date: string, opts?: AxiosRequestConfig): Promise<CountryData[]> {
    const { data } = await api.get<ApiResponse<CountryData[]>>(
      `/analytics/${siteId}/countries`,
      merge({ params: buildQuery(period, date) }, opts)
    );
    return data.data;
  },

  async getDevices(siteId: number, period: string, date: string, opts?: AxiosRequestConfig): Promise<DeviceData[]> {
    const { data } = await api.get<ApiResponse<DeviceData[]>>(
      `/analytics/${siteId}/devices`,
      merge({ params: buildQuery(period, date) }, opts)
    );
    return data.data;
  },

  async getBrowsers(siteId: number, period: string, date: string, opts?: AxiosRequestConfig): Promise<BrowserData[]> {
    const { data } = await api.get<ApiResponse<BrowserData[]>>(
      `/analytics/${siteId}/browsers`,
      merge({ params: buildQuery(period, date) }, opts)
    );
    return data.data;
  },

  async getLanguages(siteId: number, period: string, date: string, opts?: AxiosRequestConfig): Promise<LanguageData[]> {
    const { data } = await api.get<ApiResponse<LanguageData[]>>(
      `/analytics/${siteId}/languages`,
      merge({ params: buildQuery(period, date) }, opts)
    );
    return data.data;
  },
};
