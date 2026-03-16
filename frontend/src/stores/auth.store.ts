import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi } from '@/api/auth.api';
import type { User } from '@/types/auth';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('matumi_token'));
  const user = ref<User | null>(
    JSON.parse(localStorage.getItem('matumi_user') || 'null')
  );
  const loading = ref(false);
  const error = ref<string | null>(null);

  const isAuthenticated = computed(() => !!token.value);

  async function login(login: string, password: string) {
    loading.value = true;
    error.value = null;
    try {
      const response = await authApi.login({ login, password });
      token.value = response.data.token;
      user.value = response.data.user;
      localStorage.setItem('matumi_token', response.data.token);
      localStorage.setItem('matumi_user', JSON.stringify(response.data.user));
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Login failed';
      error.value = message;
      throw new Error(message);
    } finally {
      loading.value = false;
    }
  }

  async function logout() {
    try {
      await authApi.logout();
    } finally {
      token.value = null;
      user.value = null;
      localStorage.removeItem('matumi_token');
      localStorage.removeItem('matumi_user');
    }
  }

  async function checkAuth() {
    if (!token.value) return false;
    try {
      const response = await authApi.me();
      user.value = response.data;
      return true;
    } catch {
      token.value = null;
      user.value = null;
      localStorage.removeItem('matumi_token');
      localStorage.removeItem('matumi_user');
      return false;
    }
  }

  return { token, user, loading, error, isAuthenticated, login, logout, checkAuth };
});
