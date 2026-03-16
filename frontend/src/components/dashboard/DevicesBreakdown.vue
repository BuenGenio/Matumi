<template>
  <GlassCard title="Devices">
    <LoadingSpinner v-if="loading" full-height />
    <ChartWrapper v-else-if="data.length > 0" :option="chartOption" height="280px" />
    <div v-else class="text-text-muted text-sm text-center py-8">No device data available</div>
  </GlassCard>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useChartTheme } from '@/composables/useChartTheme';
import GlassCard from '@/components/shared/GlassCard.vue';
import ChartWrapper from '@/components/shared/ChartWrapper.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import type { DeviceData } from '@/types/analytics';
import type { EChartsOption } from 'echarts';

const props = defineProps<{
  data: DeviceData[];
  loading: boolean;
}>();

const chartTheme = useChartTheme();

const chartOption = computed<EChartsOption>(() => ({
  backgroundColor: 'transparent',
  tooltip: {
    trigger: 'item',
    backgroundColor: chartTheme.value.tooltipBg,
    borderColor: chartTheme.value.tooltipBorder,
    textStyle: { color: chartTheme.value.textPrimary, fontSize: 12 },
    formatter: '{b}: {c} ({d}%)',
  },
  series: [
    {
      type: 'pie',
      radius: ['55%', '80%'],
      center: ['50%', '55%'],
      itemStyle: {
        borderRadius: 6,
        borderColor: chartTheme.value.tooltipBg,
        borderWidth: 2,
      },
      label: {
        show: true,
        position: 'outside',
        color: chartTheme.value.textMuted,
        fontSize: 11,
        formatter: (params: { name: string; percent?: number }) =>
          `${params.name}\n${params.percent}%`,
      },
      labelLine: { lineStyle: { color: chartTheme.value.grid } },
      data: props.data.map((d, i) => ({
        name: d.type,
        value: d.visits,
        itemStyle: {
          color: [chartTheme.value.accent, chartTheme.value.success, chartTheme.value.warning, chartTheme.value.danger, chartTheme.value.accentLight][i % 5],
        },
      })),
    },
  ],
}));
</script>
