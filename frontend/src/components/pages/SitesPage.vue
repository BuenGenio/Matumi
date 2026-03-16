<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-text-primary">Websites</h1>
        <p class="text-sm text-text-muted mt-0.5">Manage tracked websites and get their tracking code.</p>
      </div>
      <button
        @click="openAddDialog"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Add Website
      </button>
    </div>

    <div v-if="sitesStore.error" class="glass-card p-4 border-danger/30 bg-danger/5">
      <p class="text-danger text-sm">{{ sitesStore.error }}</p>
    </div>

    <LoadingSpinner v-if="sitesStore.loading" full-height />

    <div v-else-if="sitesStore.sites.length === 0" class="glass-card p-12 text-center">
      <svg class="w-12 h-12 mx-auto text-text-muted mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
      </svg>
      <p class="text-text-muted text-sm mb-4">No websites tracked yet.</p>
      <button @click="openAddDialog" class="text-accent hover:underline text-sm font-medium">
        Add your first website
      </button>
    </div>

    <div v-else class="space-y-4">
      <div
        v-for="site in sitesStore.sites"
        :key="site.id"
        class="glass-card p-5 hover:ring-1 hover:ring-accent/20 transition-all duration-150"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-3 mb-1">
              <div class="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                <svg class="w-4 h-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3" />
                </svg>
              </div>
              <div>
                <h3 class="text-base font-semibold text-text-primary">{{ site.name }}</h3>
                <a
                  :href="site.url"
                  target="_blank"
                  class="text-xs text-text-muted hover:text-accent transition-colors"
                >{{ site.url }}</a>
              </div>
            </div>
            <div class="flex items-center gap-4 mt-3 text-xs text-text-muted">
              <span>ID: {{ site.id }}</span>
              <span>{{ site.timezone }}</span>
              <span>{{ site.currency }}</span>
              <span>Created {{ new Date(site.created).toLocaleDateString() }}</span>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button
              @click="openTrackingCode(site)"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent/10 text-accent text-xs font-medium hover:bg-accent/20 transition-colors"
            >
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
              </svg>
              Tracking Code
            </button>
            <button
              @click="openEditDialog(site)"
              class="p-1.5 rounded-lg hover:bg-[var(--color-glass-hover)] text-text-muted hover:text-text-primary transition-colors"
              title="Edit"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
              </svg>
            </button>
            <button
              @click="confirmDelete(site)"
              class="p-1.5 rounded-lg hover:bg-danger/10 text-text-muted hover:text-danger transition-colors"
              title="Delete"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Add / Edit Dialog -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-if="dialog.open" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-[var(--color-overlay)]" @click="closeDialog" />
          <div class="relative w-full max-w-lg glass-card p-6 space-y-5 z-10 max-h-[85vh] overflow-y-auto">
            <h2 class="text-lg font-bold text-text-primary">
              {{ dialog.editing ? 'Edit Website' : 'Add Website' }}
            </h2>

            <div class="space-y-4">
              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Website Name *</label>
                <input
                  v-model="form.siteName"
                  type="text"
                  placeholder="My Website"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Website URL *</label>
                <input
                  v-model="form.urls"
                  type="url"
                  placeholder="https://example.com"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-medium text-text-secondary mb-1.5">Timezone</label>
                  <select
                    v-model="form.timezone"
                    class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
                  >
                    <option value="">Default</option>
                    <template v-for="(zones, region) in sitesStore.timezones" :key="region">
                      <optgroup :label="String(region)">
                        <option v-for="(label, tz) in zones" :key="tz" :value="tz">{{ label }}</option>
                      </optgroup>
                    </template>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-medium text-text-secondary mb-1.5">Currency</label>
                  <select
                    v-model="form.currency"
                    class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
                  >
                    <option value="">Default</option>
                    <option v-for="(label, code) in sitesStore.currencies" :key="code" :value="code">
                      {{ code }} — {{ label }}
                    </option>
                  </select>
                </div>
              </div>

              <div class="flex items-center gap-6">
                <label class="inline-flex items-center gap-2 text-sm text-text-secondary cursor-pointer">
                  <input v-model="form.ecommerce" type="checkbox" class="accent-accent w-4 h-4" />
                  Ecommerce
                </label>
                <label class="inline-flex items-center gap-2 text-sm text-text-secondary cursor-pointer">
                  <input v-model="form.siteSearch" type="checkbox" class="accent-accent w-4 h-4" />
                  Site Search
                </label>
              </div>

              <details class="group">
                <summary class="text-xs font-medium text-text-muted cursor-pointer select-none hover:text-text-secondary transition-colors">
                  Advanced Options
                </summary>
                <div class="mt-3 space-y-3">
                  <div>
                    <label class="block text-xs font-medium text-text-secondary mb-1.5">Excluded IPs</label>
                    <textarea
                      v-model="form.excludedIps"
                      rows="2"
                      placeholder="One per line"
                      class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 resize-none"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-text-secondary mb-1.5">Excluded Query Parameters</label>
                    <textarea
                      v-model="form.excludedQueryParameters"
                      rows="2"
                      placeholder="e.g. session_id, utm_source"
                      class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 resize-none"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-text-secondary mb-1.5">Excluded User Agents</label>
                    <textarea
                      v-model="form.excludedUserAgents"
                      rows="2"
                      placeholder="One per line"
                      class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 resize-none"
                    />
                  </div>
                </div>
              </details>
            </div>

            <div class="flex items-center justify-end gap-3 pt-2">
              <button
                @click="closeDialog"
                class="px-4 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-[var(--color-glass-hover)] transition-colors"
              >
                Cancel
              </button>
              <button
                @click="saveForm"
                :disabled="!form.siteName || sitesStore.saving"
                class="px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:pointer-events-none"
              >
                {{ sitesStore.saving ? 'Saving...' : dialog.editing ? 'Update' : 'Create' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Tracking Code Dialog -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-if="trackingDialog.open" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-[var(--color-overlay)]" @click="trackingDialog.open = false" />
          <div class="relative w-full max-w-2xl glass-card p-6 space-y-5 z-10 max-h-[85vh] overflow-y-auto">
            <div>
              <h2 class="text-lg font-bold text-text-primary">Tracking Code</h2>
              <p class="text-sm text-text-muted mt-0.5">
                {{ trackingDialog.siteName }}
              </p>
            </div>

            <div class="space-y-4">
              <div class="flex items-center gap-4 flex-wrap">
                <label class="inline-flex items-center gap-2 text-xs text-text-secondary cursor-pointer">
                  <input v-model="trackingOpts.disableCookies" type="checkbox" class="accent-accent w-3.5 h-3.5" @change="refreshTrackingCode" />
                  Disable cookies
                </label>
                <label class="inline-flex items-center gap-2 text-xs text-text-secondary cursor-pointer">
                  <input v-model="trackingOpts.crossDomain" type="checkbox" class="accent-accent w-3.5 h-3.5" @change="refreshTrackingCode" />
                  Cross-domain
                </label>
                <label class="inline-flex items-center gap-2 text-xs text-text-secondary cursor-pointer">
                  <input v-model="trackingOpts.mergeSubdomains" type="checkbox" class="accent-accent w-3.5 h-3.5" @change="refreshTrackingCode" />
                  Merge subdomains
                </label>
                <label class="inline-flex items-center gap-2 text-xs text-text-secondary cursor-pointer">
                  <input v-model="trackingOpts.trackNoScript" type="checkbox" class="accent-accent w-3.5 h-3.5" @change="refreshTrackingCode" />
                  Noscript fallback
                </label>
              </div>

              <div>
                <div class="flex items-center justify-between mb-2">
                  <h3 class="text-xs font-semibold text-text-secondary uppercase tracking-wider">JavaScript Snippet</h3>
                  <button
                    @click="copyToClipboard(sitesStore.trackingCode?.javascript ?? '')"
                    class="inline-flex items-center gap-1 text-xs text-accent hover:underline"
                  >
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                    </svg>
                    {{ copied === 'js' ? 'Copied!' : 'Copy' }}
                  </button>
                </div>
                <LoadingSpinner v-if="sitesStore.trackingCodeLoading" />
                <pre
                  v-else
                  class="p-4 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-xs text-text-primary font-mono overflow-x-auto whitespace-pre-wrap break-all max-h-64"
                  v-text="sitesStore.trackingCode?.javascript || 'No tracking code available'"
                />
              </div>

              <div>
                <div class="flex items-center justify-between mb-2">
                  <h3 class="text-xs font-semibold text-text-secondary uppercase tracking-wider">Image Tracking (noscript)</h3>
                  <button
                    @click="copyToClipboard(sitesStore.trackingCode?.image ?? '', 'img')"
                    class="inline-flex items-center gap-1 text-xs text-accent hover:underline"
                  >
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                    </svg>
                    {{ copied === 'img' ? 'Copied!' : 'Copy' }}
                  </button>
                </div>
                <pre
                  v-if="!sitesStore.trackingCodeLoading"
                  class="p-4 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-xs text-text-primary font-mono overflow-x-auto whitespace-pre-wrap break-all max-h-40"
                  v-text="sitesStore.trackingCode?.image || 'No image tracking code available'"
                />
              </div>

              <div class="p-3 rounded-lg bg-accent/5 border border-accent/10">
                <p class="text-xs text-text-secondary leading-relaxed">
                  Paste the JavaScript snippet into your website's <code class="font-mono text-accent">&lt;head&gt;</code> section,
                  before the closing <code class="font-mono text-accent">&lt;/head&gt;</code> tag. Tracking will begin immediately
                  once the code is deployed.
                </p>
              </div>
            </div>

            <div class="flex justify-end">
              <button
                @click="trackingDialog.open = false"
                class="px-4 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-[var(--color-glass-hover)] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Delete Confirmation -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-if="deleteDialog.open" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-[var(--color-overlay)]" @click="deleteDialog.open = false" />
          <div class="relative w-full max-w-sm glass-card p-6 space-y-4 z-10">
            <h2 class="text-lg font-bold text-text-primary">Delete Website</h2>
            <p class="text-sm text-text-secondary">
              Are you sure you want to delete <strong class="text-text-primary">{{ deleteDialog.siteName }}</strong>?
              This will permanently remove all analytics data for this site.
            </p>
            <div class="flex items-center justify-end gap-3">
              <button
                @click="deleteDialog.open = false"
                class="px-4 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-[var(--color-glass-hover)] transition-colors"
              >
                Cancel
              </button>
              <button
                @click="doDelete"
                :disabled="sitesStore.saving"
                class="px-4 py-2 rounded-xl bg-danger text-white text-sm font-medium hover:bg-danger/90 transition-colors disabled:opacity-50"
              >
                {{ sitesStore.saving ? 'Deleting...' : 'Delete' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue';
import { useSitesStore } from '@/stores/sites.store';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import type { Site } from '@/types/site';

const sitesStore = useSitesStore();

const dialog = reactive({ open: false, editing: false, editId: null as number | null });
const form = reactive({
  siteName: '',
  urls: '',
  timezone: '',
  currency: '',
  ecommerce: false,
  siteSearch: true,
  excludedIps: '',
  excludedQueryParameters: '',
  excludedUserAgents: '',
});

const trackingDialog = reactive({ open: false, siteId: 0, siteName: '' });
const trackingOpts = reactive({
  disableCookies: false,
  crossDomain: false,
  mergeSubdomains: false,
  trackNoScript: false,
});
const copied = ref<string | null>(null);

const deleteDialog = reactive({ open: false, siteId: 0, siteName: '' });

function resetForm() {
  form.siteName = '';
  form.urls = '';
  form.timezone = '';
  form.currency = '';
  form.ecommerce = false;
  form.siteSearch = true;
  form.excludedIps = '';
  form.excludedQueryParameters = '';
  form.excludedUserAgents = '';
}

function openAddDialog() {
  resetForm();
  dialog.editing = false;
  dialog.editId = null;
  dialog.open = true;
}

function openEditDialog(site: Site) {
  form.siteName = site.name;
  form.urls = site.url;
  form.timezone = site.timezone;
  form.currency = site.currency;
  form.ecommerce = site.ecommerce;
  form.siteSearch = site.siteSearch;
  form.excludedIps = site.excludedIps;
  form.excludedQueryParameters = site.excludedQueryParameters;
  form.excludedUserAgents = site.excludedUserAgents;
  dialog.editing = true;
  dialog.editId = site.id;
  dialog.open = true;
}

function closeDialog() {
  dialog.open = false;
}

async function saveForm() {
  try {
    const payload = {
      siteName: form.siteName,
      urls: form.urls || undefined,
      timezone: form.timezone || undefined,
      currency: form.currency || undefined,
      ecommerce: form.ecommerce,
      siteSearch: form.siteSearch,
      excludedIps: form.excludedIps || undefined,
      excludedQueryParameters: form.excludedQueryParameters || undefined,
      excludedUserAgents: form.excludedUserAgents || undefined,
    };

    if (dialog.editing && dialog.editId) {
      await sitesStore.updateSite(dialog.editId, payload);
    } else {
      await sitesStore.createSite(payload);
    }
    closeDialog();
  } catch {
    // error is shown via store
  }
}

async function openTrackingCode(site: Site) {
  trackingDialog.siteId = site.id;
  trackingDialog.siteName = site.name;
  trackingDialog.open = true;
  copied.value = null;
  await sitesStore.fetchTrackingCode(site.id, trackingOpts);
}

async function refreshTrackingCode() {
  if (!trackingDialog.siteId) return;
  await sitesStore.fetchTrackingCode(trackingDialog.siteId, trackingOpts);
}

async function copyToClipboard(text: string, type = 'js') {
  if (!text) return;
  await navigator.clipboard.writeText(text);
  copied.value = type;
  setTimeout(() => { copied.value = null; }, 2000);
}

function confirmDelete(site: Site) {
  deleteDialog.siteId = site.id;
  deleteDialog.siteName = site.name;
  deleteDialog.open = true;
}

async function doDelete() {
  try {
    await sitesStore.deleteSite(deleteDialog.siteId);
    deleteDialog.open = false;
  } catch {
    // error is shown via store
  }
}

onMounted(() => {
  if (sitesStore.sites.length === 0) sitesStore.fetchSites();
  sitesStore.fetchTimezones();
  sitesStore.fetchCurrencies();
});
</script>
