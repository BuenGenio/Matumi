import { api } from './client';

export interface ScheduledReport {
  id: number;
  siteId: number;
  description: string;
  period: string;
  hour: number;
  type: string;
  format: string;
  reports: string[];
  recipients: string[];
  created: string;
  lastSent: string;
}

export interface CreateReportPayload {
  description?: string;
  period: string;
  hour?: number;
  reportType?: string;
  reportFormat?: string;
  reports: string[];
  recipients?: string[];
}

interface R<T> { data: T; }

export const reportsApi = {
  async getAll(siteId: number): Promise<ScheduledReport[]> {
    const { data } = await api.get<R<ScheduledReport[]>>(`/reports/${siteId}`);
    return data.data;
  },
  async create(siteId: number, payload: CreateReportPayload): Promise<{ id: number }> {
    const { data } = await api.post<R<{ id: number }>>(`/reports/${siteId}`, payload);
    return data.data;
  },
  async update(siteId: number, reportId: number, payload: Partial<CreateReportPayload>): Promise<{ id: number }> {
    const { data } = await api.put<R<{ id: number }>>(`/reports/${siteId}/${reportId}`, payload);
    return data.data;
  },
  async remove(siteId: number, reportId: number): Promise<void> {
    await api.delete(`/reports/${siteId}/${reportId}`);
  },
  async send(siteId: number, reportId: number): Promise<void> {
    await api.post(`/reports/${siteId}/${reportId}/send`);
  },
};
