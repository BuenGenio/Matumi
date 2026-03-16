import { api } from './client';

export interface EventRow {
  label: string;
  visits: number;
  uniqueVisitors: number;
  events: number;
  totalValue: number;
  avgValue: number;
  subtableId: number | null;
}

interface R<T> { data: T; }

function q(period: string, date: string, segment?: string) {
  const p: Record<string, string> = { period, date };
  if (segment) p.segment = segment;
  return p;
}

export const eventsApi = {
  async getCategories(siteId: number, period: string, date: string, segment?: string): Promise<EventRow[]> {
    const { data } = await api.get<R<EventRow[]>>(`/events/${siteId}/categories`, { params: q(period, date, segment) });
    return data.data;
  },
  async getActions(siteId: number, period: string, date: string, segment?: string): Promise<EventRow[]> {
    const { data } = await api.get<R<EventRow[]>>(`/events/${siteId}/actions`, { params: q(period, date, segment) });
    return data.data;
  },
  async getNames(siteId: number, period: string, date: string, segment?: string): Promise<EventRow[]> {
    const { data } = await api.get<R<EventRow[]>>(`/events/${siteId}/names`, { params: q(period, date, segment) });
    return data.data;
  },
};
