<template>
  <div class="glass-card p-5" :class="[$attrs.class]">
    <div v-if="title" class="flex items-center justify-between mb-4">
      <h3 class="text-sm font-semibold text-text-secondary uppercase tracking-wider">{{ title }}</h3>
      <slot name="header-action" />
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title?: string;
}>();
</script>
