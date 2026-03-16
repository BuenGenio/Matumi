import { api } from './client';

export interface Goal {
  id: number;
  siteId: number;
  name: string;
  description: string;
  matchAttribute: string;
  pattern: string;
  patternType: string;
  caseSensitive: boolean;
  allowMultiple: boolean;
  revenue: number;
  eventValueAsRevenue: boolean;
}

export interface GoalMetrics {
  conversions: number;
  visitsConverted: number;
  revenue: number;
  conversionRate: string;
}

export interface CreateGoalPayload {
  name: string;
  matchAttribute: string;
  pattern: string;
  patternType: string;
  caseSensitive?: boolean;
  revenue?: number;
  allowMultiple?: boolean;
  description?: string;
}

interface R<T> { data: T; }

function q(period: string, date: string, segment?: string) {
  const p: Record<string, string> = { period, date };
  if (segment) p.segment = segment;
  return p;
}

export const goalsApi = {
  async getAll(siteId: number): Promise<Goal[]> {
    const { data } = await api.get<R<Goal[]>>(`/goals/${siteId}`);
    return data.data;
  },
  async getMetrics(siteId: number, period: string, date: string, idGoal?: number, segment?: string): Promise<GoalMetrics> {
    const params = { ...q(period, date, segment), ...(idGoal ? { idGoal: String(idGoal) } : {}) };
    const { data } = await api.get<R<GoalMetrics>>(`/goals/${siteId}/metrics`, { params });
    return data.data;
  },
  async create(siteId: number, payload: CreateGoalPayload): Promise<Goal> {
    const { data } = await api.post<R<Goal>>(`/goals/${siteId}`, payload);
    return data.data;
  },
  async update(siteId: number, goalId: number, payload: Partial<CreateGoalPayload>): Promise<Goal> {
    const { data } = await api.put<R<Goal>>(`/goals/${siteId}/${goalId}`, payload);
    return data.data;
  },
  async remove(siteId: number, goalId: number): Promise<void> {
    await api.delete(`/goals/${siteId}/${goalId}`);
  },
};
