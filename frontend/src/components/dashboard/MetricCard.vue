<template>
  <div class="glass-card p-5 flex flex-col gap-1 group hover:glow-accent transition-shadow duration-300">
    <div class="flex items-center justify-between">
      <span class="text-xs font-semibold text-text-muted uppercase tracking-wider">{{ label }}</span>
      <div class="w-8 h-8 rounded-lg bg-[var(--color-surface-soft)] flex items-center justify-center group-hover:bg-accent/10 transition-colors">
        <slot name="icon">
          <div class="w-3 h-3 rounded-full bg-accent/50" />
        </slot>
      </div>
    </div>
    <div class="text-3xl font-bold text-text-primary tabular-nums mt-1">
      {{ formattedValue }}
    </div>
    <div v-if="subtitle" class="text-xs text-text-muted mt-0.5">
      {{ subtitle }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  label: string;
  value: number | string;
  format?: 'number' | 'duration' | 'percentage' | 'raw';
  subtitle?: string;
}>();

const formattedValue = computed(() => {
  if (props.format === 'raw' || typeof props.value === 'string') {
    return props.value;
  }

  const num = typeof props.value === 'number' ? props.value : 0;

  switch (props.format) {
    case 'duration': {
      const minutes = Math.floor(num / 60);
      const seconds = num % 60;
      if (minutes > 0) return `${minutes}m ${seconds}s`;
      return `${seconds}s`;
    }
    case 'percentage':
      return `${num}%`;
    default:
      return num.toLocaleString();
  }
});
</script>
