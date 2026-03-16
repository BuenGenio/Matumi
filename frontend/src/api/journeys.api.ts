import { api } from './client';
import type {
  JourneyTransitions,
  VisitorJourneyProfile,
  VisitorSummary,
} from '@/types/analytics';

interface ApiResponse<T> {
  data: T;
  timestamp: string;
}

function buildQuery(period: string, date: string, extra: Record<string, string> = {}) {
  return { period, date, ...extra };
}

export const journeysApi = {
  async getTransitionsByUrl(siteId: number, pageUrl: string, period: string, date: string) {
    const { data } = await api.get<ApiResponse<JourneyTransitions>>(
      `/journeys/${siteId}/transitions`,
      { params: buildQuery(period, date, { pageUrl }) }
    );

    return data.data;
  },

  async getTransitionsByTitle(siteId: number, pageTitle: string, period: string, date: string) {
    const { data } = await api.get<ApiResponse<JourneyTransitions>>(
      `/journeys/${siteId}/transitions/by-title`,
      { params: buildQuery(period, date, { pageTitle }) }
    );

    return data.data;
  },

  async getVisitors(siteId: number, count = 20) {
    const { data } = await api.get<ApiResponse<VisitorSummary[]>>(
      `/journeys/${siteId}/visitors`,
      { params: { count } }
    );

    return data.data;
  },

  async getVisitorProfile(siteId: number, visitorId: string, limitVisits = 10) {
    const { data } = await api.get<ApiResponse<VisitorJourneyProfile>>(
      `/journeys/${siteId}/visitors/${visitorId}`,
      { params: { limitVisits } }
    );

    return data.data;
  },
};
