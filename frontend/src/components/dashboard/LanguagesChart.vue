<template>
  <GlassCard title="Languages">
    <LoadingSpinner v-if="loading" full-height />
    <ChartWrapper v-else-if="data.length > 0" :option="chartOption" height="280px" />
    <div v-else class="text-text-muted text-sm text-center py-8">No language data available</div>
  </GlassCard>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useChartTheme } from '@/composables/useChartTheme';
import GlassCard from '@/components/shared/GlassCard.vue';
import ChartWrapper from '@/components/shared/ChartWrapper.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import type { LanguageData } from '@/types/analytics';
import type { EChartsOption } from 'echarts';

const props = defineProps<{
  data: LanguageData[];
  loading: boolean;
}>();

const chartTheme = useChartTheme();

const chartOption = computed<EChartsOption>(() => ({
  backgroundColor: 'transparent',
  tooltip: {
    trigger: 'axis',
    backgroundColor: chartTheme.value.tooltipBg,
    borderColor: chartTheme.value.tooltipBorder,
    textStyle: { color: chartTheme.value.textPrimary, fontSize: 12 },
    axisPointer: { type: 'shadow' },
  },
  grid: {
    left: 100,
    right: 30,
    top: 10,
    bottom: 10,
  },
  xAxis: {
    type: 'value',
    splitLine: { lineStyle: { color: chartTheme.value.grid } },
    axisLabel: { color: chartTheme.value.axis, fontSize: 10 },
  },
  yAxis: {
    type: 'category',
    data: props.data.slice(0, 8).map((l) => l.language).reverse(),
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: chartTheme.value.textSecondary, fontSize: 11 },
  },
  series: [
    {
      type: 'bar',
      data: props.data.slice(0, 8).map((l, i) => ({
        value: l.visits,
        itemStyle: {
          color: [chartTheme.value.accent, chartTheme.value.accentLight, '#93c5fd', '#bfdbfe', '#dbeafe', chartTheme.value.success, '#86efac'][i % 7],
          borderRadius: [0, 4, 4, 0],
        },
      })).reverse(),
      barWidth: '60%',
    },
  ],
}));
</script>
