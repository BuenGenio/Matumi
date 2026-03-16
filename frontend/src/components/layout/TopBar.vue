<template>
  <header class="glass-heavy sticky top-0 z-40 px-6 py-3 flex items-center justify-between">
    <div class="flex items-center gap-4">
      <button
        @click="$emit('toggle-sidebar')"
        class="lg:hidden p-2 rounded-lg hover:bg-[var(--color-glass-hover)] transition-colors"
      >
        <svg class="w-5 h-5 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
        </svg>
      </button>
      <SiteSelector />
    </div>

    <div class="flex items-center gap-3">
      <SegmentSelector @change="handleSegmentChange" />

      <DateRangePicker
        :presets="dateRange.presets"
        :selected-index="dateRange.selectedIndex.value"
        :label="dateRange.label.value"
        @select="handleDateSelect"
      />

      <ThemeSwitcher />

      <div class="flex items-center gap-2 pl-3 border-l border-[var(--color-border-subtle)]">
        <div class="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent text-sm font-semibold">
          {{ userInitial }}
        </div>
        <button
          @click="handleLogout"
          class="p-2 rounded-lg hover:bg-[var(--color-glass-hover)] transition-colors"
          title="Sign out"
        >
          <svg class="w-4 h-4 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
          </svg>
        </button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import SiteSelector from '@/components/shared/SiteSelector.vue';
import DateRangePicker from '@/components/shared/DateRangePicker.vue';
import SegmentSelector from '@/components/shared/SegmentSelector.vue';
import ThemeSwitcher from '@/components/shared/ThemeSwitcher.vue';
import { useDateRange } from '@/composables/useDateRange';

defineEmits<{
  'toggle-sidebar': [];
}>();

const router = useRouter();
const authStore = useAuthStore();
const dateRange = useDateRange();

const userInitial = computed(() =>
  (authStore.user?.login?.[0] ?? 'U').toUpperCase()
);

function handleDateSelect(index: number) {
  dateRange.select(index);
}

function handleSegmentChange(_segment: string | undefined) {
  // Segment state is managed by SegmentSelector via localStorage
}

async function handleLogout() {
  await authStore.logout();
  router.push({ name: 'login' });
}
</script>
