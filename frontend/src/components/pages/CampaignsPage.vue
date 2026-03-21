<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-text-primary">Campaigns</h1>
        <p class="text-sm text-text-muted mt-0.5">UTM campaign performance and URL builder.</p>
      </div>
      <button
        @click="showBuilder = !showBuilder"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors"
        :class="showBuilder ? 'bg-accent/10 text-accent' : 'bg-accent text-white hover:bg-accent/90'"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-3.061a4.5 4.5 0 00-1.242-7.244l4.5-4.5a4.5 4.5 0 016.364 6.364l-1.757 1.757" />
        </svg>
        {{ showBuilder ? 'Hide URL Builder' : 'Campaign URL Builder' }}
      </button>
    </div>

    <!-- UTM URL Builder -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <GlassCard v-if="showBuilder" title="Campaign URL Builder">
        <div class="space-y-4 p-1">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-medium text-text-secondary mb-1.5">Website URL <span class="text-danger">*</span></label>
              <input
                v-model="utm.url"
                type="url"
                placeholder="https://example.com/landing"
                class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
            <div>
              <label class="block text-xs font-medium text-text-secondary mb-1.5">Campaign Source <span class="text-danger">*</span> <span class="text-text-muted">(utm_source)</span></label>
              <input
                v-model="utm.source"
                type="text"
                placeholder="google, newsletter, facebook"
                class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
            <div>
              <label class="block text-xs font-medium text-text-secondary mb-1.5">Campaign Medium <span class="text-text-muted">(utm_medium)</span></label>
              <input
                v-model="utm.medium"
                type="text"
                placeholder="cpc, email, social"
                class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
            <div>
              <label class="block text-xs font-medium text-text-secondary mb-1.5">Campaign Name <span class="text-text-muted">(utm_campaign)</span></label>
              <input
                v-model="utm.campaign"
                type="text"
                placeholder="spring_sale, product_launch"
                class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
            <div>
              <label class="block text-xs font-medium text-text-secondary mb-1.5">Campaign Term <span class="text-text-muted">(utm_term)</span></label>
              <input
                v-model="utm.term"
                type="text"
                placeholder="running+shoes, analytics"
                class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
            <div>
              <label class="block text-xs font-medium text-text-secondary mb-1.5">Campaign Content <span class="text-text-muted">(utm_content)</span></label>
              <input
                v-model="utm.content"
                type="text"
                placeholder="logolink, textlink, banner_v2"
                class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
          </div>

          <div v-if="generatedUrl" class="mt-4 p-4 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)]">
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs font-medium text-text-secondary">Generated URL</span>
              <button
                @click="copyUrl"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                :class="copied ? 'bg-green-500/15 text-green-600 dark:text-green-400' : 'bg-accent/10 text-accent hover:bg-accent/20'"
              >
                <svg v-if="!copied" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9.75a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
                </svg>
                <svg v-else class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                {{ copied ? 'Copied!' : 'Copy' }}
              </button>
            </div>
            <code class="block text-sm text-text-primary break-all font-mono leading-relaxed">{{ generatedUrl }}</code>
          </div>

          <div class="flex items-center gap-3">
            <button
              @click="saveToHistory"
              :disabled="!generatedUrl"
              class="px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:pointer-events-none"
            >Save to History</button>
            <button
              @click="clearUtm"
              class="px-4 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-[var(--color-glass-hover)] transition-colors"
            >Clear</button>
          </div>

          <div v-if="savedUrls.length > 0" class="border-t border-[var(--color-border-subtle)] pt-4 mt-4">
            <h4 class="text-xs font-medium text-text-secondary mb-2">Saved URLs ({{ savedUrls.length }})</h4>
            <div class="space-y-2 max-h-48 overflow-y-auto">
              <div
                v-for="(item, i) in savedUrls"
                :key="i"
                class="flex items-center justify-between gap-3 p-2 rounded-lg hover:bg-[var(--color-glass-hover)] group"
              >
                <div class="min-w-0 flex-1">
                  <div class="text-sm font-medium text-text-primary truncate">{{ item.campaign || item.source }}</div>
                  <div class="text-xs text-text-muted truncate font-mono">{{ item.url }}</div>
                </div>
                <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button @click="copySavedUrl(item.url)" class="p-1 rounded hover:bg-[var(--color-glass-hover)] text-text-muted" title="Copy">
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9.75a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
                    </svg>
                  </button>
                  <button @click="removeSavedUrl(i)" class="p-1 rounded hover:bg-danger/10 text-text-muted hover:text-danger" title="Remove">
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </GlassCard>
    </Transition>

    <div v-if="error" class="glass-card p-4 border-danger/30 bg-danger/5">
      <p class="text-danger text-sm">{{ error }}</p>
    </div>

    <GlassCard title="Campaigns">
      <template #header-action>
        <ExportButton v-if="campaigns.length" :columns="campaignColumns" :data="campaigns" filename="campaigns" />
      </template>
      <LoadingSpinner v-if="loading" full-height />
      <template v-else>
        <div v-if="campaigns.length === 0" class="py-12 text-center text-text-muted text-sm">
          No campaign data for this period. Use the URL Builder to create tracked campaign links.
        </div>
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
      </template>
    </GlassCard>

    <GlassCard title="Keywords">
      <template #header-action>
        <ExportButton v-if="keywords.length" :columns="keywordColumns" :data="keywords" filename="keywords" />
      </template>
      <LoadingSpinner v-if="keywordsLoading" full-height />
      <template v-else>
        <div v-if="keywords.length === 0" class="py-12 text-center text-text-muted text-sm">
          No keyword data for this period.
        </div>
        <DataTable v-else :columns="keywordColumns" :data="keywords">
          <template #cell-visits="{ value }">
            <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
          </template>
          <template #cell-actions="{ value }">
            <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
          </template>
        </DataTable>
      </template>
    </GlassCard>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue';
import GlassCard from '@/components/shared/GlassCard.vue';
import DataTable from '@/components/shared/DataTable.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import ExportButton from '@/components/shared/ExportButton.vue';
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

const showBuilder = ref(false);
const copied = ref(false);

const STORAGE_KEY = 'matumi_campaign_urls';

interface SavedCampaignUrl {
  url: string;
  source: string;
  campaign: string;
  created: string;
}

const savedUrls = ref<SavedCampaignUrl[]>(loadSavedUrls());

function loadSavedUrls(): SavedCampaignUrl[] {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch { return []; }
}

function persistSavedUrls() {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedUrls.value));
  }
}

const utm = reactive({
  url: '',
  source: '',
  medium: '',
  campaign: '',
  term: '',
  content: '',
});

const generatedUrl = computed(() => {
  if (!utm.url || !utm.source) return '';
  try {
    const url = new URL(utm.url);
    if (utm.source) url.searchParams.set('utm_source', utm.source);
    if (utm.medium) url.searchParams.set('utm_medium', utm.medium);
    if (utm.campaign) url.searchParams.set('utm_campaign', utm.campaign);
    if (utm.term) url.searchParams.set('utm_term', utm.term);
    if (utm.content) url.searchParams.set('utm_content', utm.content);
    return url.toString();
  } catch {
    return '';
  }
});

function copyUrl() {
  if (!generatedUrl.value) return;
  navigator.clipboard.writeText(generatedUrl.value);
  copied.value = true;
  setTimeout(() => { copied.value = false; }, 2000);
}

function copySavedUrl(url: string) {
  navigator.clipboard.writeText(url);
}

function saveToHistory() {
  if (!generatedUrl.value) return;
  savedUrls.value.unshift({
    url: generatedUrl.value,
    source: utm.source,
    campaign: utm.campaign,
    created: new Date().toISOString(),
  });
  persistSavedUrls();
}

function removeSavedUrl(index: number) {
  savedUrls.value.splice(index, 1);
  persistSavedUrls();
}

function clearUtm() {
  utm.url = '';
  utm.source = '';
  utm.medium = '';
  utm.campaign = '';
  utm.term = '';
  utm.content = '';
}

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
  if (!sitesStore.currentSiteId) return;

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
watch(() => sitesStore.currentSiteId, loadData);
watch([period, date], loadData);
</script>
