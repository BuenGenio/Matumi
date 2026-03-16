<template>
  <div class="min-h-screen flex items-center justify-center px-4">
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/4 -left-32 w-96 h-96 bg-sky-500/10 rounded-full blur-[128px]" />
      <div class="absolute bottom-1/4 -right-32 w-96 h-96 bg-blue-400/10 rounded-full blur-[128px]" />
    </div>

    <div class="glass-card p-10 w-full max-w-md relative z-10">
      <div class="flex items-center gap-3 mb-8">
        <div class="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
          <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 18L7 10L11 14L15 6L21 12" />
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-text-primary">Matumi</h1>
      </div>

      <p class="text-text-secondary mb-8">Sign in to your analytics dashboard</p>

      <form @submit.prevent="handleLogin" class="space-y-5">
        <div>
          <label for="login" class="block text-sm font-medium text-text-secondary mb-1.5">Username</label>
          <input
            id="login"
            v-model="form.login"
            type="text"
            autocomplete="username"
            required
            class="w-full px-4 py-3 rounded-xl bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary placeholder-text-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors"
            placeholder="Enter your username"
          />
        </div>

        <div>
          <label for="password" class="block text-sm font-medium text-text-secondary mb-1.5">Password</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            autocomplete="current-password"
            required
            class="w-full px-4 py-3 rounded-xl bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary placeholder-text-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors"
            placeholder="Enter your password"
          />
        </div>

        <div v-if="authStore.error" class="p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">
          {{ authStore.error }}
        </div>

        <button
          type="submit"
          :disabled="authStore.loading"
          class="w-full py-3 px-4 rounded-xl bg-accent hover:bg-accent-light text-white font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed glow-accent"
        >
          <span v-if="authStore.loading" class="inline-flex items-center gap-2">
            <svg class="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Signing in...
          </span>
          <span v-else>Sign In</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

const router = useRouter();
const authStore = useAuthStore();

const form = reactive({ login: '', password: '' });

async function handleLogin() {
  try {
    await authStore.login(form.login, form.password);
    router.push({ name: 'dashboard' });
  } catch {
    // error is stored in authStore.error
  }
}
</script>
