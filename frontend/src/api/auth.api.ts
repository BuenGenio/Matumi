import { api } from './client';
import type { LoginRequest, AuthResponse, User } from '@/types/auth';

export const authApi = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/login', credentials);
    return data;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },

  async me(): Promise<{ data: User }> {
    const { data } = await api.get<{ data: User }>('/auth/me');
    return data;
  },
};
