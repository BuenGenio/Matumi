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
        :is-custom="dateRange.isCustom.value"
        :custom-from="dateRange.customFrom.value"
        :custom-to="dateRange.customTo.value"
        @select="handleDateSelect"
        @custom-range="handleCustomRange"
      />

      <button
        @click="handleRefresh"
        class="p-2 rounded-lg hover:bg-[var(--color-glass-hover)] transition-colors group"
        :class="{ 'animate-spin': refreshing }"
        title="Refresh data"
      >
        <svg class="w-4 h-4 text-text-muted group-hover:text-text-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182M2.985 19.644l3.181-3.183" />
        </svg>
      </button>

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
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { useAnalyticsStore } from '@/stores/analytics.store';
import { useSitesStore } from '@/stores/sites.store';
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
const analyticsStore = useAnalyticsStore();
const sitesStore = useSitesStore();
const dateRange = useDateRange();
const refreshing = ref(false);

const userInitial = computed(() =>
  (authStore.user?.login?.[0] ?? 'U').toUpperCase()
);

function handleDateSelect(index: number) {
  dateRange.select(index);
}

function handleCustomRange(r: { from: string; to: string }) {
  dateRange.applyCustomRange(r.from, r.to);
}

function handleSegmentChange(_segment: string | undefined) {
}

async function handleRefresh() {
  if (refreshing.value) return;
  refreshing.value = true;
  try {
    if (sitesStore.currentSiteId) {
      await analyticsStore.fetchAll(
        sitesStore.currentSiteId,
        dateRange.period.value,
        dateRange.date.value,
        true,
        { period: dateRange.seriesPeriod.value, date: dateRange.seriesDate.value }
      );
    }
  } finally {
    setTimeout(() => { refreshing.value = false; }, 400);
  }
}

async function handleLogout() {
  await authStore.logout();
  router.push({ name: 'login' });
}
</script>
