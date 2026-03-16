<template>
  <GlassCard title="Visitor Locations">
    <LoadingSpinner v-if="loading" full-height />
    <div v-else-if="data.length > 0" class="space-y-4">
      <div class="space-y-2">
        <div
          v-for="(country, i) in data.slice(0, 10)"
          :key="i"
          class="group"
        >
          <div class="flex items-center justify-between gap-3 mb-1">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-base leading-none">{{ countryFlag(country.code) }}</span>
              <span class="text-sm text-text-primary truncate">{{ country.country }}</span>
            </div>
            <span class="text-sm text-text-secondary tabular-nums shrink-0">
              {{ country.visits.toLocaleString() }}
            </span>
          </div>
          <div class="w-full h-1 rounded-full bg-[var(--color-surface-soft)] overflow-hidden">
            <div
              class="h-full rounded-full bg-accent/60 group-hover:bg-accent transition-colors"
              :style="{ width: barWidth(country.visits) }"
            />
          </div>
        </div>
      </div>
    </div>
    <div v-else class="text-text-muted text-sm text-center py-8">No location data available</div>
  </GlassCard>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import GlassCard from '@/components/shared/GlassCard.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import type { CountryData } from '@/types/analytics';

const props = defineProps<{
  data: CountryData[];
  loading: boolean;
}>();

const maxVisits = computed(() => Math.max(...props.data.map((c) => c.visits), 1));

function barWidth(visits: number): string {
  return `${(visits / maxVisits.value) * 100}%`;
}

function countryFlag(code: string): string {
  if (!code || code.length !== 2) return '';
  const points = [...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65);
  return String.fromCodePoint(...points);
}
</script>
