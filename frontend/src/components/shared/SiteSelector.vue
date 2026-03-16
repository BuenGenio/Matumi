<template>
  <div class="relative" ref="containerRef">
    <button
      @click="isOpen = !isOpen"
      class="flex items-center gap-2 px-3 py-2 rounded-lg glass hover:bg-glass-hover transition-colors text-sm"
    >
      <div class="w-2 h-2 rounded-full bg-success" />
      <span class="text-text-primary font-medium max-w-[160px] truncate">
        {{ sitesStore.selectedSite?.name || 'Select site' }}
      </span>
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
        class="absolute top-full left-0 mt-1 w-64 glass-card p-2 z-50"
      >
        <div
          v-for="site in sitesStore.sites"
          :key="site.id"
          @click="selectSite(site.id)"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors"
          :class="site.id === sitesStore.currentSiteId ? 'bg-accent/15 text-accent-light' : 'hover:bg-[var(--color-glass-hover)] text-text-primary'"
        >
          <div class="w-1.5 h-1.5 rounded-full" :class="site.id === sitesStore.currentSiteId ? 'bg-accent' : 'bg-text-muted'" />
          <div class="min-w-0">
            <div class="text-sm font-medium truncate">{{ site.name }}</div>
            <div class="text-xs text-text-muted truncate">{{ site.url }}</div>
          </div>
        </div>
        <div v-if="sitesStore.sites.length === 0" class="px-3 py-4 text-center text-text-muted text-sm">
          No sites available
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useSitesStore } from '@/stores/sites.store';

const sitesStore = useSitesStore();
const isOpen = ref(false);
const containerRef = ref<HTMLElement | null>(null);

function selectSite(id: number) {
  sitesStore.selectSite(id);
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
