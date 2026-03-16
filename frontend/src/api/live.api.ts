import { api } from './client';
import type { LiveCounters, VisitorSummary } from '@/types/analytics';

interface ApiResponse<T> {
  data: T;
  timestamp: string;
}

export const liveApi = {
  async getCounters(siteId: number, lastMinutes = 30): Promise<LiveCounters> {
    const { data } = await api.get<ApiResponse<LiveCounters>>(
      `/live/${siteId}/counters`,
      { params: { lastMinutes } }
    );
    return data.data;
  },

  async getVisitors(siteId: number, count = 20): Promise<VisitorSummary[]> {
    const { data } = await api.get<ApiResponse<VisitorSummary[]>>(
      `/live/${siteId}/visitors`,
      { params: { count } }
    );
    return data.data;
  },
};
