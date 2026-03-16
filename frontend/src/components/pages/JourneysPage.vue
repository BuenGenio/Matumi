<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-text-primary">Journeys</h1>
      <p class="text-sm text-text-muted mt-0.5">
        Explore page transitions and recent visitor paths using Matomo transitions and live profile data.
      </p>
    </div>

    <GlassCard title="Transition Explorer">
      <form class="grid grid-cols-1 lg:grid-cols-[160px_1fr_auto] gap-3" @submit.prevent="runSearch">
        <label class="flex flex-col gap-1">
          <span class="text-xs font-semibold uppercase tracking-wider text-text-muted">Lookup Mode</span>
          <select
            v-model="searchMode"
            class="px-3 py-3 rounded-xl bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary focus:outline-none focus:border-accent"
          >
            <option value="url">Page URL</option>
            <option value="title">Page Title</option>
          </select>
        </label>

        <label class="flex flex-col gap-1">
          <span class="text-xs font-semibold uppercase tracking-wider text-text-muted">
            {{ searchMode === 'url' ? 'Page URL' : 'Page Title' }}
          </span>
          <input
            v-model="searchValue"
            :placeholder="searchMode === 'url' ? (sitesStore.selectedSite?.url || 'https://example.com/page') : 'Homepage'"
            class="px-4 py-3 rounded-xl bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary placeholder-text-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
          />
        </label>

        <div class="flex items-end">
          <button
            type="submit"
            class="w-full lg:w-auto px-4 py-3 rounded-xl bg-accent hover:bg-accent-light text-white font-medium transition-colors"
          >
            Inspect
          </button>
        </div>
      </form>

      <div v-if="journeysStore.error" class="mt-4 p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">
        {{ journeysStore.error }}
      </div>
    </GlassCard>

    <template v-if="journeysStore.transitions">
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <GlassCard v-for="metric in transitionMetrics" :key="metric.label">
          <div class="text-xs font-semibold uppercase tracking-wider text-text-muted">{{ metric.label }}</div>
          <div class="text-2xl font-bold text-text-primary mt-2 tabular-nums">{{ metric.value.toLocaleString() }}</div>
        </GlassCard>
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <GlassCard title="Previous Pages">
          <DataTable :columns="transitionColumns" :data="journeysStore.transitions.previousPages" />
        </GlassCard>

        <GlassCard title="Following Pages">
          <DataTable :columns="transitionColumns" :data="journeysStore.transitions.followingPages" />
        </GlassCard>
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <GlassCard title="Site Searches">
          <DataTable :columns="transitionColumns" :data="siteSearchRows" />
        </GlassCard>

        <GlassCard title="Outlinks and Downloads">
          <DataTable :columns="transitionColumns" :data="outboundRows" />
        </GlassCard>
      </div>
    </template>

    <div class="grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-4">
      <GlassCard title="Recent Visitors">
        <LoadingSpinner v-if="journeysStore.loadingVisitors" full-height />
        <div v-else class="space-y-2">
          <button
            v-for="visitor in journeysStore.visitors"
            :key="visitor.visitorId"
            type="button"
            class="w-full text-left p-3 rounded-xl border transition-colors"
            :class="selectedVisitorId === visitor.visitorId
              ? 'border-accent bg-accent/10'
              : 'border-[var(--color-border-subtle)] hover:bg-[var(--color-surface-soft)]'"
            @click="selectVisitor(visitor.visitorId)"
          >
            <div class="flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="font-medium text-text-primary truncate">
                  {{ visitor.city ? `${visitor.city}, ${visitor.country}` : visitor.country || 'Unknown visitor' }}
                </div>
                <div class="text-xs text-text-muted truncate">
                  {{ visitor.browser }} • {{ visitor.device || 'Unknown device' }}
                </div>
              </div>
              <div class="text-right shrink-0">
                <div class="text-sm font-semibold text-text-primary tabular-nums">{{ visitor.totalActions }}</div>
                <div class="text-xs text-text-muted">{{ visitor.lastActionTime }}</div>
              </div>
            </div>
          </button>

          <div v-if="journeysStore.visitors.length === 0" class="text-sm text-text-muted text-center py-8">
            No recent visitors available
          </div>
        </div>
      </GlassCard>

      <GlassCard title="Visitor Path">
        <LoadingSpinner v-if="journeysStore.loadingProfile" full-height />
        <div v-else-if="journeysStore.visitorProfile" class="space-y-4">
          <div class="flex flex-wrap gap-3 text-sm text-text-secondary">
            <span>Visitor ID: <span class="font-mono text-text-primary">{{ journeysStore.visitorProfile.visitorId }}</span></span>
            <span v-if="journeysStore.visitorProfile.previousVisitorId">Previous: <span class="font-mono text-text-primary">{{ journeysStore.visitorProfile.previousVisitorId }}</span></span>
            <span v-if="journeysStore.visitorProfile.nextVisitorId">Next: <span class="font-mono text-text-primary">{{ journeysStore.visitorProfile.nextVisitorId }}</span></span>
          </div>

          <div
            v-for="visit in journeysStore.visitorProfile.visits"
            :key="visit.id"
            class="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-soft)] p-4"
          >
            <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <div class="font-semibold text-text-primary">{{ visit.country || 'Unknown location' }}</div>
                <div class="text-sm text-text-muted">
                  {{ visit.browser }} • {{ visit.device || 'Unknown device' }} • {{ visit.referrerType || 'Direct' }}
                </div>
              </div>
              <div class="text-right">
                <div class="text-sm font-semibold text-text-primary tabular-nums">{{ visit.totalActions }} actions</div>
                <div class="text-xs text-text-muted">{{ visit.visitDuration }} • {{ visit.lastActionTime }}</div>
              </div>
            </div>

            <ol class="space-y-3">
              <li
                v-for="(action, actionIndex) in visit.actions"
                :key="`${visit.id}-${actionIndex}-${action.timestamp}`"
                class="flex gap-3"
              >
                <div class="flex flex-col items-center">
                  <span class="w-2.5 h-2.5 rounded-full bg-accent mt-1.5" />
                  <span
                    v-if="actionIndex < visit.actions.length - 1"
                    class="w-px flex-1 bg-[var(--color-border-subtle)] mt-2"
                  />
                </div>
                <div class="min-w-0 pb-2">
                  <div class="font-medium text-text-primary">{{ action.title }}</div>
                  <div class="text-xs text-text-muted mt-1">
                    {{ action.type }} <span v-if="action.timeSpent">• {{ action.timeSpent }}</span>
                  </div>
                  <div v-if="action.url" class="text-xs text-text-secondary truncate mt-1">{{ action.url }}</div>
                </div>
              </li>
            </ol>
          </div>
        </div>

        <div v-else class="text-sm text-text-muted text-center py-10">
          Select a visitor to inspect their recent path.
        </div>
      </GlassCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import GlassCard from '@/components/shared/GlassCard.vue';
import DataTable from '@/components/shared/DataTable.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import { useSitesStore } from '@/stores/sites.store';
import { useJourneysStore } from '@/stores/journeys.store';
import { useDateRange } from '@/composables/useDateRange';

const sitesStore = useSitesStore();
const journeysStore = useJourneysStore();
const { period, date } = useDateRange();

const searchMode = ref<'url' | 'title'>('url');
const searchValue = ref('');
const selectedVisitorId = ref('');

const transitionColumns = [
  { key: 'label', label: 'Page / Source' },
  { key: 'referrers', label: 'Referrals', align: 'right' as const },
];

const transitionMetrics = computed(() => {
  const metrics = journeysStore.transitions?.metrics;
  if (!metrics) {
    return [];
  }

  return [
    { label: 'Pageviews', value: metrics.pageviews },
    { label: 'Exits', value: metrics.exits },
    { label: 'Loops', value: metrics.loops },
    { label: 'Following Actions', value: metrics.transitionsToFollowingPages + metrics.transitionsToSearch },
  ];
});

const siteSearchRows = computed(() => {
  if (!journeysStore.transitions) {
    return [];
  }

  return [
    ...journeysStore.transitions.previousSiteSearches,
    ...journeysStore.transitions.followingSiteSearches,
  ];
});

const outboundRows = computed(() => {
  if (!journeysStore.transitions) {
    return [];
  }

  return [
    ...journeysStore.transitions.outlinks,
    ...journeysStore.transitions.downloads,
  ];
});

async function runSearch() {
  if (!sitesStore.currentSiteId || !searchValue.value.trim()) {
    return;
  }

  if (searchMode.value === 'url') {
    await journeysStore.fetchTransitionsByUrl(
      sitesStore.currentSiteId,
      searchValue.value.trim(),
      period.value,
      date.value
    );
  } else {
    await journeysStore.fetchTransitionsByTitle(
      sitesStore.currentSiteId,
      searchValue.value.trim(),
      period.value,
      date.value
    );
  }
}

async function loadVisitors() {
  if (!sitesStore.currentSiteId) {
    return;
  }

  await journeysStore.fetchVisitors(sitesStore.currentSiteId, 12);

  if (!selectedVisitorId.value && journeysStore.visitors.length > 0) {
    await selectVisitor(journeysStore.visitors[0].visitorId);
  }
}

async function selectVisitor(visitorId: string) {
  if (!sitesStore.currentSiteId || !visitorId) {
    return;
  }

  selectedVisitorId.value = visitorId;
  await journeysStore.fetchVisitorProfile(sitesStore.currentSiteId, visitorId, 8);
}

function seedSearchValue() {
  if (!searchValue.value && sitesStore.selectedSite?.url) {
    searchValue.value = sitesStore.selectedSite.url;
  }
}

onMounted(async () => {
  seedSearchValue();
  await loadVisitors();
});

watch(() => sitesStore.currentSiteId, async () => {
  selectedVisitorId.value = '';
  seedSearchValue();
  await loadVisitors();
});

watch([period, date], async () => {
  if (journeysStore.transitions && searchValue.value.trim()) {
    await runSearch();
  }
});
</script>
