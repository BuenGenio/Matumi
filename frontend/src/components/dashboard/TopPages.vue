<template>
  <GlassCard title="Top Pages">
    <LoadingSpinner v-if="loading" full-height />
    <div v-else class="space-y-2.5">
      <div
        v-for="(page, i) in data.slice(0, 8)"
        :key="i"
        class="group"
      >
        <div class="flex items-center justify-between gap-3 mb-1">
          <span class="text-sm text-text-primary truncate flex-1">{{ page.path }}</span>
          <span class="text-sm text-text-secondary tabular-nums shrink-0">{{ page.visits.toLocaleString() }}</span>
        </div>
        <div class="w-full h-1 rounded-full bg-[var(--color-surface-soft)] overflow-hidden">
          <div
            class="h-full rounded-full bg-accent/60 group-hover:bg-accent transition-colors"
            :style="{ width: barWidth(page.visits) }"
          />
        </div>
      </div>
      <div v-if="data.length === 0" class="text-text-muted text-sm text-center py-8">
        No page data available
      </div>
    </div>
  </GlassCard>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import GlassCard from '@/components/shared/GlassCard.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import type { PageData } from '@/types/analytics';

const props = defineProps<{
  data: PageData[];
  loading: boolean;
}>();

const maxVisits = computed(() => Math.max(...props.data.map((p) => p.visits), 1));

function barWidth(visits: number): string {
  return `${(visits / maxVisits.value) * 100}%`;
}
</script>
