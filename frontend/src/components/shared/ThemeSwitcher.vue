<template>
  <div class="glass inline-flex items-center rounded-xl p-1">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
      :class="themeStore.mode === option.value
        ? 'bg-accent text-white shadow-sm'
        : 'text-text-secondary hover:text-text-primary hover:bg-[var(--color-glass-hover)]'"
      @click="themeStore.setMode(option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { useThemeStore } from '@/stores/theme.store';

const themeStore = useThemeStore();

const options = [
  { label: 'Auto', value: 'auto' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
] as const;
</script>
