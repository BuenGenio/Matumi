import { api } from './client';
import type { Site, CreateSitePayload, UpdateSitePayload, TrackingCode } from '@/types/site';

interface ApiResponse<T> {
  data: T;
}

export const sitesApi = {
  async getAll(): Promise<Site[]> {
    const { data } = await api.get<ApiResponse<Site[]>>('/sites');
    return data.data;
  },

  async getOne(id: number): Promise<Site> {
    const { data } = await api.get<ApiResponse<Site>>(`/sites/${id}`);
    return data.data;
  },

  async create(payload: CreateSitePayload): Promise<Site> {
    const { data } = await api.post<ApiResponse<Site>>('/sites', payload);
    return data.data;
  },

  async update(id: number, payload: UpdateSitePayload): Promise<Site> {
    const { data } = await api.put<ApiResponse<Site>>(`/sites/${id}`, payload);
    return data.data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/sites/${id}`);
  },

  async getTrackingCode(id: number, options?: {
    mergeSubdomains?: boolean;
    mergeAliasUrls?: boolean;
    disableCookies?: boolean;
    trackNoScript?: boolean;
    crossDomain?: boolean;
  }): Promise<TrackingCode> {
    const params: Record<string, string> = {};
    if (options?.mergeSubdomains) params.mergeSubdomains = '1';
    if (options?.mergeAliasUrls) params.mergeAliasUrls = '1';
    if (options?.disableCookies) params.disableCookies = '1';
    if (options?.trackNoScript) params.trackNoScript = '1';
    if (options?.crossDomain) params.crossDomain = '1';

    const { data } = await api.get<ApiResponse<TrackingCode>>(
      `/sites/${id}/tracking-code`,
      { params }
    );
    return data.data;
  },

  async getTimezones(): Promise<Record<string, Record<string, string>>> {
    const { data } = await api.get<ApiResponse<Record<string, Record<string, string>>>>('/sites/timezones');
    return data.data;
  },

  async getCurrencies(): Promise<Record<string, string>> {
    const { data } = await api.get<ApiResponse<Record<string, string>>>('/sites/currencies');
    return data.data;
  },
};
