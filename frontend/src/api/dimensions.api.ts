import { api } from './client';

export interface CustomDimension {
  id: number;
  name: string;
  scope: string;
  active: boolean;
  index: number;
  caseSensitive: boolean;
  extractions: Array<{ dimension: string; pattern: string }>;
}

export interface DimensionReportRow {
  value: string;
  visits: number;
  uniqueVisitors: number;
  actions: number;
}

export interface CreateDimensionPayload {
  name: string;
  scope: string;
  active?: boolean;
  extractions?: Array<{ dimension: string; pattern: string }>;
  caseSensitive?: boolean;
}

interface R<T> { data: T; }

function q(period: string, date: string, segment?: string) {
  const p: Record<string, string> = { period, date };
  if (segment) p.segment = segment;
  return p;
}

export const dimensionsApi = {
  async getAll(siteId: number): Promise<CustomDimension[]> {
    const { data } = await api.get<R<CustomDimension[]>>(`/dimensions/${siteId}`);
    return data.data;
  },
  async getReport(siteId: number, dimId: number, period: string, date: string, segment?: string): Promise<DimensionReportRow[]> {
    const { data } = await api.get<R<DimensionReportRow[]>>(`/dimensions/${siteId}/${dimId}/report`, { params: q(period, date, segment) });
    return data.data;
  },
  async getScopes(siteId: number): Promise<Array<{ value: string; name: string }>> {
    const { data } = await api.get<R<Array<{ value: string; name: string }>>>(`/dimensions/${siteId}/scopes`);
    return data.data;
  },
  async create(siteId: number, payload: CreateDimensionPayload): Promise<CustomDimension> {
    const { data } = await api.post<R<CustomDimension>>(`/dimensions/${siteId}`, payload);
    return data.data;
  },
  async update(siteId: number, dimId: number, payload: Partial<CreateDimensionPayload>): Promise<{ id: number }> {
    const { data } = await api.put<R<{ id: number }>>(`/dimensions/${siteId}/${dimId}`, payload);
    return data.data;
  },
};
