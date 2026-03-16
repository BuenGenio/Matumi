<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-text-primary">Campaigns</h1>
      <p class="text-sm text-text-muted mt-0.5">UTM campaign performance for the selected site and date range.</p>
    </div>

    <div v-if="error" class="glass-card p-4 border-danger/30 bg-danger/5">
      <p class="text-danger text-sm">{{ error }}</p>
    </div>

    <GlassCard title="Campaigns">
      <LoadingSpinner v-if="loading" full-height />
      <DataTable v-else :columns="campaignColumns" :data="campaigns">
        <template #cell-visits="{ value }">
          <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
        </template>
        <template #cell-uniqueVisitors="{ value }">
          <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
        </template>
        <template #cell-actions="{ value }">
          <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
        </template>
        <template #cell-bounceRate="{ value }">
          <span class="tabular-nums">{{ value }}</span>
        </template>
        <template #cell-conversions="{ value }">
          <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
        </template>
        <template #cell-revenue="{ value }">
          <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
        </template>
      </DataTable>
    </GlassCard>

    <GlassCard title="Keywords">
      <LoadingSpinner v-if="keywordsLoading" full-height />
      <DataTable v-else :columns="keywordColumns" :data="keywords">
        <template #cell-visits="{ value }">
          <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
        </template>
        <template #cell-actions="{ value }">
          <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
        </template>
      </DataTable>
    </GlassCard>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import GlassCard from '@/components/shared/GlassCard.vue';
import DataTable from '@/components/shared/DataTable.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import { useSitesStore } from '@/stores/sites.store';
import { useDateRange } from '@/composables/useDateRange';
import { campaignsApi } from '@/api/campaigns.api';
import type { CampaignRow, KeywordRow } from '@/api/campaigns.api';

const sitesStore = useSitesStore();
const { period, date } = useDateRange();

const campaigns = ref<CampaignRow[]>([]);
const keywords = ref<KeywordRow[]>([]);
const loading = ref(false);
const keywordsLoading = ref(false);
const error = ref<string | null>(null);

const campaignColumns = [
  { key: 'name', label: 'Campaign' },
  { key: 'visits', label: 'Visits', align: 'right' as const },
  { key: 'uniqueVisitors', label: 'Unique', align: 'right' as const },
  { key: 'actions', label: 'Actions', align: 'right' as const },
  { key: 'bounceRate', label: 'Bounce Rate', align: 'right' as const },
  { key: 'conversions', label: 'Conversions', align: 'right' as const },
  { key: 'revenue', label: 'Revenue', align: 'right' as const },
];

const keywordColumns = [
  { key: 'keyword', label: 'Keyword' },
  { key: 'visits', label: 'Visits', align: 'right' as const },
  { key: 'actions', label: 'Actions', align: 'right' as const },
];

async function loadData() {
  if (!sitesStore.currentSiteId) {
    return;
  }

  loading.value = true;
  keywordsLoading.value = true;
  error.value = null;

  try {
    const [campaignsRes, keywordsRes] = await Promise.all([
      campaignsApi.getCampaigns(sitesStore.currentSiteId, period.value, date.value),
      campaignsApi.getKeywords(sitesStore.currentSiteId, period.value, date.value),
    ]);
    campaigns.value = campaignsRes;
    keywords.value = keywordsRes;
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
      || 'Failed to load campaign analytics';
  } finally {
    loading.value = false;
    keywordsLoading.value = false;
  }
}

onMounted(loadData);

watch(() => sitesStore.currentSiteId, () => {
  loadData();
});

watch([period, date], () => {
  loadData();
});
</script>
