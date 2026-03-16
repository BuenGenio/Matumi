<template>
  <GlassCard>
    <div class="flex items-center gap-3 mb-4">
      <div class="relative flex items-center justify-center w-3 h-3">
        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
        <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-success" />
      </div>
      <span class="text-sm font-semibold text-text-secondary uppercase tracking-wider">Realtime</span>
    </div>

    <div v-if="counters" class="grid grid-cols-2 gap-4">
      <div>
        <div class="text-2xl font-bold text-text-primary tabular-nums">{{ counters.visitors }}</div>
        <div class="text-xs text-text-muted mt-0.5">Active visitors</div>
      </div>
      <div>
        <div class="text-2xl font-bold text-text-primary tabular-nums">{{ counters.visits }}</div>
        <div class="text-xs text-text-muted mt-0.5">Visits (30m)</div>
      </div>
      <div>
        <div class="text-2xl font-bold text-text-primary tabular-nums">{{ counters.actions }}</div>
        <div class="text-xs text-text-muted mt-0.5">Actions (30m)</div>
      </div>
      <div>
        <div class="text-2xl font-bold text-text-primary tabular-nums">{{ counters.conversions }}</div>
        <div class="text-xs text-text-muted mt-0.5">Conversions</div>
      </div>
    </div>

    <div v-else class="flex items-center justify-center h-24">
      <LoadingSpinner size="sm" />
    </div>
  </GlassCard>
</template>

<script setup lang="ts">
import GlassCard from '@/components/shared/GlassCard.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import type { LiveCounters } from '@/types/analytics';

defineProps<{
  counters: LiveCounters | null;
}>();
</script>
