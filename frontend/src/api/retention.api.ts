import { api } from './client';

export interface BucketRow {
  label: string;
  visits: number;
  uniqueVisitors: number;
}

interface R<T> { data: T; }

function q(period: string, date: string, segment?: string) {
  const p: Record<string, string> = { period, date };
  if (segment) p.segment = segment;
  return p;
}

export const retentionApi = {
  async getVisitFrequency(siteId: number, period: string, date: string, segment?: string): Promise<BucketRow[]> {
    const { data } = await api.get<R<BucketRow[]>>(`/retention/${siteId}/visit-frequency`, { params: q(period, date, segment) });
    return data.data;
  },
  async getDaysSinceLast(siteId: number, period: string, date: string, segment?: string): Promise<BucketRow[]> {
    const { data } = await api.get<R<BucketRow[]>>(`/retention/${siteId}/days-since-last`, { params: q(period, date, segment) });
    return data.data;
  },
  async getVisitDuration(siteId: number, period: string, date: string, segment?: string): Promise<BucketRow[]> {
    const { data } = await api.get<R<BucketRow[]>>(`/retention/${siteId}/visit-duration`, { params: q(period, date, segment) });
    return data.data;
  },
  async getPagesPerVisit(siteId: number, period: string, date: string, segment?: string): Promise<BucketRow[]> {
    const { data } = await api.get<R<BucketRow[]>>(`/retention/${siteId}/pages-per-visit`, { params: q(period, date, segment) });
    return data.data;
  },
};
