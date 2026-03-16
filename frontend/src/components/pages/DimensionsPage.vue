<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold text-text-primary">Custom Dimensions</h1>

    <div v-if="!sitesStore.currentSiteId" class="glass-card p-12 text-center">
      <p class="text-text-muted text-sm">Select a site to manage custom dimensions.</p>
    </div>

    <template v-else>
      <div v-if="error" class="glass-card p-4 border-danger/30 bg-danger/5">
        <p class="text-danger text-sm">{{ error }}</p>
      </div>

      <GlassCard title="Dimensions">
        <div class="flex items-center justify-between mb-4">
          <p class="text-sm text-text-muted">Configure custom dimensions for your analytics.</p>
          <button
            @click="openAddDialog"
            class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Create Dimension
          </button>
        </div>

        <LoadingSpinner v-if="loading && dimensions.length === 0" full-height />

        <div v-else-if="dimensions.length === 0" class="py-12 text-center">
          <p class="text-text-muted text-sm mb-4">No custom dimensions configured.</p>
          <button @click="openAddDialog" class="text-accent hover:underline text-sm font-medium">
            Create your first dimension
          </button>
        </div>

        <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="dim in dimensions"
            :key="dim.id"
            @click="selectDimension(dim)"
            class="glass-card p-5 cursor-pointer transition-all duration-150 hover:ring-1"
            :class="selectedDimId === dim.id ? 'ring-accent/50 ring-1' : 'hover:ring-accent/20'"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0 flex-1">
                <h3 class="text-base font-semibold text-text-primary mb-1">{{ dim.name }}</h3>
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="inline-flex px-2 py-0.5 rounded-md bg-[var(--color-surface-soft)] text-text-secondary text-xs">{{ dim.scope }}</span>
                  <span
                    v-if="dim.active"
                    class="inline-flex px-2 py-0.5 rounded-md bg-success/20 text-success text-xs"
                  >
                    Active
                  </span>
                  <span
                    v-else
                    class="inline-flex px-2 py-0.5 rounded-md bg-text-muted/20 text-text-muted text-xs"
                  >
                    Inactive
                  </span>
                </div>
              </div>
              <button
                @click.stop="openEditDialog(dim)"
                class="p-1.5 rounded-lg hover:bg-[var(--color-glass-hover)] text-text-muted hover:text-text-primary transition-colors shrink-0"
                title="Edit"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </GlassCard>

      <GlassCard v-if="selectedDimId" :title="`Report: ${selectedDimension?.name ?? 'Dimension'}`">
        <LoadingSpinner v-if="reportLoading" full-height />
        <DataTable v-else :columns="reportColumns" :data="reportData">
          <template #cell-visits="{ value }">
            <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
          </template>
          <template #cell-uniqueVisitors="{ value }">
            <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
          </template>
          <template #cell-actions="{ value }">
            <span class="tabular-nums">{{ Number(value).toLocaleString() }}</span>
          </template>
        </DataTable>
      </GlassCard>
    </template>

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
              {{ dialog.editing ? 'Edit Dimension' : 'Create Dimension' }}
            </h2>

            <div class="space-y-4">
              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Name</label>
                <input
                  v-model="form.name"
                  type="text"
                  placeholder="Custom dimension name"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Scope</label>
                <select
                  v-model="form.scope"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
                >
                  <option v-for="opt in scopeOptions" :key="opt.value" :value="opt.value">{{ opt.name }}</option>
                </select>
              </div>

              <div class="flex items-center gap-6">
                <label class="inline-flex items-center gap-2 text-sm text-text-secondary cursor-pointer">
                  <input v-model="form.active" type="checkbox" class="accent-accent w-4 h-4" />
                  Active
                </label>
                <label class="inline-flex items-center gap-2 text-sm text-text-secondary cursor-pointer">
                  <input v-model="form.caseSensitive" type="checkbox" class="accent-accent w-4 h-4" />
                  Case sensitive
                </label>
              </div>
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
                :disabled="!form.name.trim() || saving"
                class="px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:pointer-events-none"
              >
                {{ saving ? 'Saving...' : dialog.editing ? 'Update' : 'Create' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { useSitesStore } from '@/stores/sites.store';
import { useDateRange } from '@/composables/useDateRange';
import GlassCard from '@/components/shared/GlassCard.vue';
import DataTable from '@/components/shared/DataTable.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import { dimensionsApi } from '@/api/dimensions.api';
import type { CustomDimension, DimensionReportRow, CreateDimensionPayload } from '@/api/dimensions.api';

const sitesStore = useSitesStore();
const { period, date } = useDateRange();

const dimensions = ref<CustomDimension[]>([]);
const selectedDimId = ref<number | null>(null);
const reportData = ref<DimensionReportRow[]>([]);
const loading = ref(false);
const reportLoading = ref(false);
const saving = ref(false);
const error = ref<string | null>(null);
const scopeOptions = ref<Array<{ value: string; name: string }>>([{ value: 'visit', name: 'Visit' }, { value: 'action', name: 'Action' }]);

const selectedDimension = computed(() => dimensions.value.find((d) => d.id === selectedDimId.value));

const reportColumns = [
  { key: 'value', label: 'Value' },
  { key: 'visits', label: 'Visits', align: 'right' as const },
  { key: 'uniqueVisitors', label: 'Unique', align: 'right' as const },
  { key: 'actions', label: 'Actions', align: 'right' as const },
];

const dialog = reactive({ open: false, editing: false, editId: null as number | null });
const form = reactive({
  name: '',
  scope: 'visit',
  active: true,
  caseSensitive: false,
});

function resetForm() {
  form.name = '';
  form.scope = 'visit';
  form.active = true;
  form.caseSensitive = false;
}

function openAddDialog() {
  resetForm();
  dialog.editing = false;
  dialog.editId = null;
  dialog.open = true;
}

function openEditDialog(dim: CustomDimension) {
  form.name = dim.name;
  form.scope = dim.scope;
  form.active = dim.active;
  form.caseSensitive = dim.caseSensitive;
  dialog.editing = true;
  dialog.editId = dim.id;
  dialog.open = true;
}

function closeDialog() {
  dialog.open = false;
}

function selectDimension(dim: CustomDimension) {
  selectedDimId.value = dim.id;
}

async function loadDimensions() {
  if (!sitesStore.currentSiteId) return;
  loading.value = true;
  error.value = null;
  try {
    dimensions.value = await dimensionsApi.getAll(sitesStore.currentSiteId);
    const scopes = await dimensionsApi.getScopes(sitesStore.currentSiteId);
    if (scopes?.length) scopeOptions.value = scopes;
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to load dimensions';
  } finally {
    loading.value = false;
  }
}

async function loadReport() {
  if (!sitesStore.currentSiteId || !selectedDimId.value) return;
  reportLoading.value = true;
  error.value = null;
  try {
    reportData.value = await dimensionsApi.getReport(
      sitesStore.currentSiteId,
      selectedDimId.value,
      period.value,
      date.value
    );
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to load report';
    reportData.value = [];
  } finally {
    reportLoading.value = false;
  }
}

async function saveForm() {
  if (!sitesStore.currentSiteId) return;
  saving.value = true;
  error.value = null;
  try {
    const payload: CreateDimensionPayload = {
      name: form.name.trim(),
      scope: form.scope,
      active: form.active,
      caseSensitive: form.caseSensitive,
    };
    if (dialog.editing && dialog.editId) {
      await dimensionsApi.update(sitesStore.currentSiteId, dialog.editId, payload);
    } else {
      await dimensionsApi.create(sitesStore.currentSiteId, payload);
    }
    closeDialog();
    await loadDimensions();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to save dimension';
  } finally {
    saving.value = false;
  }
}

onMounted(loadDimensions);

watch(() => sitesStore.currentSiteId, () => {
  loadDimensions();
  selectedDimId.value = null;
  reportData.value = [];
});

watch(selectedDimId, () => {
  if (selectedDimId.value) loadReport();
  else reportData.value = [];
});

watch([period, date], () => {
  if (selectedDimId.value) loadReport();
});
</script>
