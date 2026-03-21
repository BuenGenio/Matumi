import { api } from './client';

export interface FunnelStep {
  id?: number;
  name: string;
  patternType: string;
  pattern: string;
  required: boolean;
  position?: number;
}

export interface Funnel {
  id?: number;
  goalId?: number;
  siteId: number;
  name: string;
  activated: boolean;
  isNonGoalFunnel: boolean;
  steps: FunnelStep[];
  dateCreated?: string;
}

export interface FunnelStepPayload {
  name: string;
  pattern_type: string;
  pattern: string;
  required: boolean;
}

export interface CreateGoalFunnelPayload {
  idGoal: number;
  isActivated: boolean;
  steps: FunnelStepPayload[];
}

export interface CreateStandaloneFunnelPayload {
  funnelName: string;
  steps: FunnelStepPayload[];
  idFunnel?: number;
}

interface R<T> { data: T; }

function q(period: string, date: string, segment?: string) {
  const p: Record<string, string> = { period, date };
  if (segment) p.segment = segment;
  return p;
}

export const funnelsApi = {
  async getAll(siteId: number): Promise<Funnel[]> {
    const { data } = await api.get<R<Funnel[]>>(`/funnels/${siteId}`);
    return data.data;
  },
  async getFunnel(siteId: number, funnelId: number): Promise<Funnel> {
    const { data } = await api.get<R<Funnel>>(`/funnels/${siteId}/funnel/${funnelId}`);
    return data.data;
  },
  async getGoalFunnel(siteId: number, goalId: number): Promise<Funnel> {
    const { data } = await api.get<R<Funnel>>(`/funnels/${siteId}/goal/${goalId}`);
    return data.data;
  },
  async getMetrics(siteId: number, period: string, date: string, opts?: { idFunnel?: number; idGoal?: number; segment?: string }): Promise<unknown> {
    const params: Record<string, string> = q(period, date, opts?.segment);
    if (opts?.idFunnel) params.idFunnel = String(opts.idFunnel);
    if (opts?.idGoal) params.idGoal = String(opts.idGoal);
    const { data } = await api.get(`/funnels/${siteId}/metrics`, { params });
    return data.data;
  },
  async getFlow(siteId: number, period: string, date: string, opts?: { idFunnel?: number; idGoal?: number; segment?: string }): Promise<unknown> {
    const params: Record<string, string> = q(period, date, opts?.segment);
    if (opts?.idFunnel) params.idFunnel = String(opts.idFunnel);
    if (opts?.idGoal) params.idGoal = String(opts.idGoal);
    const { data } = await api.get(`/funnels/${siteId}/flow`, { params });
    return data.data;
  },
  async getFlowTable(siteId: number, period: string, date: string, opts?: { idFunnel?: number; idGoal?: number; segment?: string }): Promise<unknown> {
    const params: Record<string, string> = q(period, date, opts?.segment);
    if (opts?.idFunnel) params.idFunnel = String(opts.idFunnel);
    if (opts?.idGoal) params.idGoal = String(opts.idGoal);
    const { data } = await api.get(`/funnels/${siteId}/flow-table`, { params });
    return data.data;
  },
  async getEntries(siteId: number, funnelId: number, period: string, date: string, step?: number, segment?: string): Promise<unknown> {
    const params: Record<string, string> = q(period, date, segment);
    if (step !== undefined) params.step = String(step);
    const { data } = await api.get(`/funnels/${siteId}/entries/${funnelId}`, { params });
    return data.data;
  },
  async getExits(siteId: number, funnelId: number, period: string, date: string, step?: number, segment?: string): Promise<unknown> {
    const params: Record<string, string> = q(period, date, segment);
    if (step !== undefined) params.step = String(step);
    const { data } = await api.get(`/funnels/${siteId}/exits/${funnelId}`, { params });
    return data.data;
  },
  async createGoalFunnel(siteId: number, payload: CreateGoalFunnelPayload): Promise<Funnel> {
    const { data } = await api.post<R<Funnel>>(`/funnels/${siteId}/goal`, payload);
    return data.data;
  },
  async createStandaloneFunnel(siteId: number, payload: CreateStandaloneFunnelPayload): Promise<Funnel> {
    const { data } = await api.post<R<Funnel>>(`/funnels/${siteId}/standalone`, payload);
    return data.data;
  },
  async updateGoalFunnel(siteId: number, goalId: number, payload: { isActivated?: boolean; steps?: FunnelStepPayload[] }): Promise<Funnel> {
    const { data } = await api.put<R<Funnel>>(`/funnels/${siteId}/goal/${goalId}`, payload);
    return data.data;
  },
  async updateStandaloneFunnel(siteId: number, funnelId: number, payload: { funnelName: string; steps: FunnelStepPayload[] }): Promise<Funnel> {
    const { data } = await api.put<R<Funnel>>(`/funnels/${siteId}/standalone/${funnelId}`, payload);
    return data.data;
  },
  async deleteGoalFunnel(siteId: number, goalId: number): Promise<void> {
    await api.delete(`/funnels/${siteId}/goal/${goalId}`);
  },
  async deleteStandaloneFunnel(siteId: number, funnelId: number): Promise<void> {
    await api.delete(`/funnels/${siteId}/standalone/${funnelId}`);
  },
};
