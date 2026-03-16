<template>
  <div class="relative" ref="containerRef">
    <button
      @click="isOpen = !isOpen"
      class="flex items-center gap-2 px-3 py-2 rounded-lg glass hover:bg-glass-hover transition-colors text-sm"
    >
      <svg class="w-4 h-4 text-text-muted" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z" clip-rule="evenodd" />
      </svg>
      <span class="text-text-primary font-medium">{{ label }}</span>
      <svg class="w-4 h-4 text-text-muted transition-transform" :class="{ 'rotate-180': isOpen }" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
      </svg>
    </button>

    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 -translate-y-1 scale-95"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 -translate-y-1 scale-95"
    >
      <div
        v-if="isOpen"
        class="absolute top-full right-0 mt-1 w-52 glass-card p-2 z-50"
      >
        <div
          v-for="(preset, i) in presets"
          :key="i"
          @click="handleSelect(i)"
          class="px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm"
          :class="i === selectedIndex ? 'bg-accent/15 text-accent-light' : 'hover:bg-[var(--color-glass-hover)] text-text-primary'"
        >
          {{ preset.label }}
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

const props = defineProps<{
  presets: Array<{ label: string; period: string; date: string }>;
  selectedIndex: number;
  label: string;
}>();

const emit = defineEmits<{
  select: [index: number];
}>();

const isOpen = ref(false);
const containerRef = ref<HTMLElement | null>(null);

function handleSelect(index: number) {
  emit('select', index);
  isOpen.value = false;
}

function handleClickOutside(e: MouseEvent) {
  if (containerRef.value && !containerRef.value.contains(e.target as Node)) {
    isOpen.value = false;
  }
}

onMounted(() => document.addEventListener('click', handleClickOutside));
onUnmounted(() => document.removeEventListener('click', handleClickOutside));
</script>
