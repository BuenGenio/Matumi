<template>
  <GlassCard title="Visitors Overview">
    <LoadingSpinner v-if="loading" full-height />
    <ChartWrapper v-else :option="chartOption" height="320px" />
  </GlassCard>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useChartTheme } from '@/composables/useChartTheme';
import GlassCard from '@/components/shared/GlassCard.vue';
import ChartWrapper from '@/components/shared/ChartWrapper.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import type { TimeSeriesPoint } from '@/types/analytics';
import type { EChartsOption } from 'echarts';

const props = defineProps<{
  data: TimeSeriesPoint[];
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
    axisPointer: { type: 'cross', crossStyle: { color: chartTheme.value.grid } },
  },
  legend: {
    top: 0,
    right: 0,
    textStyle: { color: chartTheme.value.textMuted, fontSize: 11 },
    itemWidth: 12,
    itemHeight: 3,
  },
  grid: {
    left: 50,
    right: 20,
    top: 35,
    bottom: 30,
  },
  xAxis: {
    type: 'category',
    data: props.data.map((d) => formatDate(d.date)),
    axisLine: { lineStyle: { color: chartTheme.value.grid } },
    axisLabel: { color: chartTheme.value.axis, fontSize: 10 },
    axisTick: { show: false },
  },
  yAxis: {
    type: 'value',
    splitLine: { lineStyle: { color: chartTheme.value.grid } },
    axisLabel: { color: chartTheme.value.axis, fontSize: 10 },
  },
  series: [
    {
      name: 'Visitors',
      type: 'line',
      data: props.data.map((d) => d.visitors),
      smooth: true,
      symbol: 'none',
      lineStyle: { color: chartTheme.value.accent, width: 2.5 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: chartTheme.value.alpha(chartTheme.value.accent, 0.3) },
            { offset: 1, color: chartTheme.value.alpha(chartTheme.value.accent, 0.03) },
          ],
        },
      },
    },
    {
      name: 'Pageviews',
      type: 'line',
      data: props.data.map((d) => d.pageviews),
      smooth: true,
      symbol: 'none',
      lineStyle: { color: chartTheme.value.success, width: 2 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: chartTheme.value.alpha(chartTheme.value.success, 0.15) },
            { offset: 1, color: chartTheme.value.alpha(chartTheme.value.success, 0.02) },
          ],
        },
      },
    },
  ],
}));

function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
}
</script>
