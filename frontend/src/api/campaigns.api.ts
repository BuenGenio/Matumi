import { api } from './client';

export interface CampaignRow {
  name: string;
  visits: number;
  uniqueVisitors: number;
  actions: number;
  conversions: number;
  revenue: number;
  bounceRate: string;
}

export interface KeywordRow {
  keyword: string;
  visits: number;
  actions: number;
}

interface R<T> { data: T; }

function q(period: string, date: string, segment?: string) {
  const p: Record<string, string> = { period, date };
  if (segment) p.segment = segment;
  return p;
}

export const campaignsApi = {
  async getCampaigns(siteId: number, period: string, date: string, segment?: string): Promise<CampaignRow[]> {
    const { data } = await api.get<R<CampaignRow[]>>(`/campaigns/${siteId}`, { params: q(period, date, segment) });
    return data.data;
  },
  async getKeywords(siteId: number, period: string, date: string, segment?: string): Promise<KeywordRow[]> {
    const { data } = await api.get<R<KeywordRow[]>>(`/campaigns/${siteId}/keywords`, { params: q(period, date, segment) });
    return data.data;
  },
};
