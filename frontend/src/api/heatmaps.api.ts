import { api } from './client';

export interface Heatmap {
  id: number;
  siteId: number;
  name: string;
  matchPageRules: unknown[];
  sampleLimit: number;
  sampleRate: number;
  excludedElements: string;
  screenshotUrl: string;
  breakpointMobile: number;
  breakpointTablet: number;
  status: string;
  dateCreated: string;
}

export interface SessionRecording {
  id: number;
  siteId: number;
  name: string;
  matchPageRules: unknown[];
  sampleLimit: number;
  sampleRate: number;
  minSessionTime: number;
  requiresActivity: boolean;
  captureKeystrokes: boolean;
  status: string;
  dateCreated: string;
}

export interface CreateHeatmapPayload {
  name: string;
  matchPageRules: unknown[];
  sampleLimit?: number;
  sampleRate?: number;
  excludedElements?: string;
  screenshotUrl?: string;
  breakpointMobile?: number;
  breakpointTablet?: number;
}

export interface CreateRecordingPayload {
  name: string;
  matchPageRules?: unknown[];
  sampleLimit?: number;
  sampleRate?: number;
  minSessionTime?: number;
  requiresActivity?: boolean;
  captureKeystrokes?: boolean;
}

interface R<T> { data: T; }

function q(period: string, date: string, segment?: string) {
  const p: Record<string, string> = { period, date };
  if (segment) p.segment = segment;
  return p;
}

export const heatmapsApi = {
  // ── Heatmaps ──
  async getHeatmaps(siteId: number): Promise<Heatmap[]> {
    const { data } = await api.get<R<Heatmap[]>>(`/heatmaps/${siteId}`);
    return data.data;
  },
  async getHeatmap(siteId: number, hsrId: number): Promise<Heatmap> {
    const { data } = await api.get<R<Heatmap>>(`/heatmaps/${siteId}/heatmap/${hsrId}`);
    return data.data;
  },
  async createHeatmap(siteId: number, payload: CreateHeatmapPayload): Promise<Heatmap> {
    const { data } = await api.post<R<Heatmap>>(`/heatmaps/${siteId}`, payload);
    return data.data;
  },
  async updateHeatmap(siteId: number, hsrId: number, payload: Partial<CreateHeatmapPayload>): Promise<Heatmap> {
    const { data } = await api.put<R<Heatmap>>(`/heatmaps/${siteId}/heatmap/${hsrId}`, payload);
    return data.data;
  },
  async deleteHeatmap(siteId: number, hsrId: number): Promise<void> {
    await api.delete(`/heatmaps/${siteId}/heatmap/${hsrId}`);
  },
  async pauseHeatmap(siteId: number, hsrId: number): Promise<void> {
    await api.post(`/heatmaps/${siteId}/heatmap/${hsrId}/pause`);
  },
  async resumeHeatmap(siteId: number, hsrId: number): Promise<void> {
    await api.post(`/heatmaps/${siteId}/heatmap/${hsrId}/resume`);
  },
  async endHeatmap(siteId: number, hsrId: number): Promise<void> {
    await api.post(`/heatmaps/${siteId}/heatmap/${hsrId}/end`);
  },
  async getHeatmapMetadata(siteId: number, hsrId: number, period: string, date: string, segment?: string): Promise<unknown> {
    const { data } = await api.get(`/heatmaps/${siteId}/heatmap/${hsrId}/metadata`, { params: q(period, date, segment) });
    return data.data;
  },
  async getHeatmapData(siteId: number, hsrId: number, period: string, date: string, heatmapType = 'click', deviceType = 'desktop', segment?: string): Promise<unknown> {
    const { data } = await api.get(`/heatmaps/${siteId}/heatmap/${hsrId}/data`, { params: { ...q(period, date, segment), heatmapType, deviceType } });
    return data.data;
  },

  // ── Session Recordings ──
  async getRecordings(siteId: number): Promise<SessionRecording[]> {
    const { data } = await api.get<R<SessionRecording[]>>(`/heatmaps/${siteId}/recordings`);
    return data.data;
  },
  async getRecording(siteId: number, hsrId: number): Promise<SessionRecording> {
    const { data } = await api.get<R<SessionRecording>>(`/heatmaps/${siteId}/recording/${hsrId}`);
    return data.data;
  },
  async createRecording(siteId: number, payload: CreateRecordingPayload): Promise<SessionRecording> {
    const { data } = await api.post<R<SessionRecording>>(`/heatmaps/${siteId}/recordings`, payload);
    return data.data;
  },
  async updateRecording(siteId: number, hsrId: number, payload: Partial<CreateRecordingPayload>): Promise<SessionRecording> {
    const { data } = await api.put<R<SessionRecording>>(`/heatmaps/${siteId}/recording/${hsrId}`, payload);
    return data.data;
  },
  async deleteRecording(siteId: number, hsrId: number): Promise<void> {
    await api.delete(`/heatmaps/${siteId}/recording/${hsrId}`);
  },
  async pauseRecording(siteId: number, hsrId: number): Promise<void> {
    await api.post(`/heatmaps/${siteId}/recording/${hsrId}/pause`);
  },
  async resumeRecording(siteId: number, hsrId: number): Promise<void> {
    await api.post(`/heatmaps/${siteId}/recording/${hsrId}/resume`);
  },
  async endRecording(siteId: number, hsrId: number): Promise<void> {
    await api.post(`/heatmaps/${siteId}/recording/${hsrId}/end`);
  },
  async getRecordedSessions(siteId: number, hsrId: number, period: string, date: string, segment?: string): Promise<unknown> {
    const { data } = await api.get(`/heatmaps/${siteId}/recording/${hsrId}/sessions`, { params: q(period, date, segment) });
    return data.data;
  },
  async getRecordedSession(siteId: number, hsrId: number, logHsrId: number): Promise<unknown> {
    const { data } = await api.get(`/heatmaps/${siteId}/recording/${hsrId}/session/${logHsrId}`);
    return data.data;
  },
};
