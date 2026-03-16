<template>
  <div class="flex items-center justify-center" :class="containerClass">
    <svg
      class="animate-spin text-accent"
      :class="sizeClass"
      viewBox="0 0 24 24"
    >
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" />
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(defineProps<{
  size?: 'sm' | 'md' | 'lg';
  fullHeight?: boolean;
}>(), {
  size: 'md',
  fullHeight: false,
});

const sizeClass = computed(() => ({
  sm: 'h-4 w-4',
  md: 'h-8 w-8',
  lg: 'h-12 w-12',
}[props.size]));

const containerClass = computed(() => props.fullHeight ? 'h-64' : '');
</script>
