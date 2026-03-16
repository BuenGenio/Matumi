<template>
  <v-chart
    :option="option"
    :autoresize="true"
    class="w-full"
    :style="{ height: height }"
    :theme="chartTheme.echartsTheme"
  />
</template>

<script setup lang="ts">
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { LineChart, BarChart, PieChart, MapChart } from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  VisualMapComponent,
  GeoComponent,
} from 'echarts/components';
import VChart from 'vue-echarts';
import type { EChartsOption } from 'echarts';
import { useChartTheme } from '@/composables/useChartTheme';

use([
  CanvasRenderer,
  LineChart,
  BarChart,
  PieChart,
  MapChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  VisualMapComponent,
  GeoComponent,
]);

const chartTheme = useChartTheme();

withDefaults(defineProps<{
  option: EChartsOption;
  height?: string;
}>(), {
  height: '300px',
});
</script>
