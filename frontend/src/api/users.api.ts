import { api } from './client';

export interface ManagedUser {
  login: string;
  email: string;
  isSuperUser: boolean;
  role: string;
  registered: string;
  uses2fa: boolean;
  lastSeen: string | null;
}

export interface AvailableRole {
  id: string;
  name: string;
  description: string;
}

export interface CreateUserPayload {
  login: string;
  password: string;
  email: string;
  initialIdSite?: number;
  access?: string;
}

interface R<T> { data: T; }

export const usersApi = {
  async getAll(idSite?: number): Promise<ManagedUser[]> {
    const { data } = await api.get<R<ManagedUser[]>>('/users', { params: idSite ? { idSite: String(idSite) } : {} });
    return data.data;
  },
  async getRoles(): Promise<AvailableRole[]> {
    const { data } = await api.get<R<AvailableRole[]>>('/users/roles');
    return data.data;
  },
  async create(payload: CreateUserPayload): Promise<{ login: string; email: string }> {
    const { data } = await api.post<R<{ login: string; email: string }>>('/users', payload);
    return data.data;
  },
  async setAccess(login: string, access: string, idSites: number[]): Promise<void> {
    await api.put(`/users/${encodeURIComponent(login)}/access`, { access, idSites });
  },
  async setSuperUser(login: string, hasSuperUserAccess: boolean): Promise<void> {
    await api.put(`/users/${encodeURIComponent(login)}/superuser`, { hasSuperUserAccess });
  },
  async updateUser(login: string, updates: { email?: string; password?: string }): Promise<void> {
    await api.put(`/users/${encodeURIComponent(login)}`, updates);
  },
  async remove(login: string): Promise<void> {
    await api.delete(`/users/${encodeURIComponent(login)}`);
  },
};
