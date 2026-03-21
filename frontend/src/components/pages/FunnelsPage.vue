<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-text-primary">Funnels</h1>
        <p class="text-sm text-text-muted mt-0.5">Analyze conversion paths and identify drop-off points.</p>
      </div>
      <button
        @click="openAddDialog"
        :disabled="!sitesStore.currentSiteId"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:pointer-events-none"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Add Funnel
      </button>
    </div>

    <div v-if="!sitesStore.currentSiteId" class="glass-card p-12 text-center">
      <p class="text-text-muted text-sm">Select a site to manage funnels.</p>
    </div>

    <template v-else>
      <div v-if="error" class="glass-card p-4 border-danger/30 bg-danger/5">
        <p class="text-danger text-sm">{{ error }}</p>
      </div>

      <LoadingSpinner v-if="loading && !funnels.length" full-height />

      <template v-else>
        <!-- Metrics overview for selected funnel -->
        <GlassCard v-if="selectedFunnel && funnelMetrics" title="Funnel Metrics">
          <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div class="bg-[var(--color-surface-soft)] rounded-xl p-4">
              <div class="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Entries</div>
              <div class="text-2xl font-bold text-text-primary tabular-nums">{{ funnelMetrics.nb_entries ?? 0 }}</div>
            </div>
            <div class="bg-[var(--color-surface-soft)] rounded-xl p-4">
              <div class="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Exits</div>
              <div class="text-2xl font-bold text-text-primary tabular-nums">{{ funnelMetrics.nb_exits ?? 0 }}</div>
            </div>
            <div class="bg-[var(--color-surface-soft)] rounded-xl p-4">
              <div class="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Conversions</div>
              <div class="text-2xl font-bold text-text-primary tabular-nums">{{ funnelMetrics.nb_conversions ?? 0 }}</div>
            </div>
            <div class="bg-[var(--color-surface-soft)] rounded-xl p-4">
              <div class="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Conversion Rate</div>
              <div class="text-2xl font-bold text-text-primary tabular-nums">{{ funnelMetrics.conversion_rate ?? '0%' }}</div>
            </div>
          </div>
        </GlassCard>

        <!-- Funnel list -->
        <div class="space-y-4">
          <h2 class="text-base font-semibold text-text-primary">Funnels</h2>
          <LoadingSpinner v-if="loading" />
          <div v-else-if="funnels.length === 0" class="glass-card p-12 text-center">
            <svg class="w-12 h-12 mx-auto text-text-muted mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
            </svg>
            <p class="text-text-muted text-sm mb-4">No funnels yet.</p>
            <button @click="openAddDialog" class="text-accent hover:underline text-sm font-medium">
              Create your first funnel
            </button>
          </div>
          <div v-else class="grid gap-4">
            <div
              v-for="funnel in funnels"
              :key="funnel.id ?? funnel.goalId ?? funnel.name"
              class="glass-card p-5 transition-all duration-150 cursor-pointer"
              :class="selectedFunnel?.id === funnel.id && selectedFunnel?.goalId === funnel.goalId
                ? 'ring-1 ring-accent/40'
                : 'hover:ring-1 hover:ring-accent/20'"
              @click="selectFunnel(funnel)"
            >
              <div class="flex items-start justify-between gap-4">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-2 mb-1">
                    <h3 class="text-base font-semibold text-text-primary">{{ funnel.name }}</h3>
                    <span
                      class="inline-flex px-2 py-0.5 rounded-md text-[11px] font-medium"
                      :class="funnel.activated ? 'bg-emerald-500/15 text-emerald-400' : 'bg-[var(--color-surface-soft)] text-text-muted'"
                    >
                      {{ funnel.activated ? 'Active' : 'Inactive' }}
                    </span>
                    <span
                      class="inline-flex px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--color-surface-soft)] text-text-muted"
                    >
                      {{ funnel.isNonGoalFunnel ? 'Standalone' : `Goal #${funnel.goalId}` }}
                    </span>
                  </div>
                  <div class="flex items-center gap-2 mt-2">
                    <div
                      v-for="(step, idx) in funnel.steps"
                      :key="idx"
                      class="flex items-center gap-2"
                    >
                      <span class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--color-surface-soft)] text-xs text-text-secondary">
                        <span class="font-semibold text-accent">{{ idx + 1 }}</span>
                        {{ step.name }}
                      </span>
                      <svg v-if="idx < funnel.steps.length - 1" class="w-3.5 h-3.5 text-text-muted shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                      </svg>
                    </div>
                  </div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button
                    @click.stop="openEditDialog(funnel)"
                    class="p-1.5 rounded-lg hover:bg-[var(--color-glass-hover)] text-text-muted hover:text-text-primary transition-colors"
                    title="Edit"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                    </svg>
                  </button>
                  <button
                    @click.stop="confirmDelete(funnel)"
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
        </div>
      </template>
    </template>

    <!-- Add/Edit Funnel Dialog -->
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
          <div class="relative w-full max-w-xl glass-card p-6 space-y-5 z-10 max-h-[85vh] overflow-y-auto">
            <h2 class="text-lg font-bold text-text-primary">
              {{ dialog.editing ? 'Edit Funnel' : 'Add Funnel' }}
            </h2>
            <div class="space-y-4">
              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Funnel Name *</label>
                <input v-model="form.name" type="text" placeholder="e.g. Checkout funnel"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40" />
              </div>

              <div>
                <div class="flex items-center justify-between mb-2">
                  <label class="text-xs font-medium text-text-secondary">Steps</label>
                  <button @click="addStep"
                    class="text-xs text-accent hover:underline font-medium">+ Add Step</button>
                </div>
                <div class="space-y-3">
                  <div v-for="(step, idx) in form.steps" :key="idx" class="bg-[var(--color-surface-soft)] rounded-xl p-3 space-y-2">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-bold text-accent">Step {{ idx + 1 }}</span>
                      <button v-if="form.steps.length > 1" @click="removeStep(idx)"
                        class="text-xs text-danger hover:underline">Remove</button>
                    </div>
                    <input v-model="step.name" type="text" :placeholder="`Step ${idx + 1} name`"
                      class="w-full px-3 py-1.5 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40" />
                    <div class="grid grid-cols-2 gap-2">
                      <select v-model="step.pattern_type"
                        class="px-3 py-1.5 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border-subtle)] text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40">
                        <option value="url">URL</option>
                        <option value="path">Path</option>
                        <option value="event_name">Event Name</option>
                        <option value="event_category">Event Category</option>
                        <option value="event_action">Event Action</option>
                      </select>
                      <input v-model="step.pattern" type="text" placeholder="Pattern"
                        class="px-3 py-1.5 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40" />
                    </div>
                    <label class="inline-flex items-center gap-2 text-xs text-text-muted cursor-pointer">
                      <input v-model="step.required" type="checkbox" class="accent-accent w-3.5 h-3.5" />
                      Required step
                    </label>
                  </div>
                </div>
              </div>
            </div>
            <div class="flex items-center justify-end gap-3 pt-2">
              <button @click="closeDialog"
                class="px-4 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-[var(--color-glass-hover)] transition-colors">
                Cancel
              </button>
              <button @click="saveForm" :disabled="!form.name.trim() || form.steps.length === 0 || saving"
                class="px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:pointer-events-none">
                {{ saving ? 'Saving...' : dialog.editing ? 'Update' : 'Create' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Delete confirmation -->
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
            <h2 class="text-lg font-bold text-text-primary">Delete Funnel</h2>
            <p class="text-sm text-text-secondary">
              Are you sure you want to delete <strong class="text-text-primary">{{ deleteDialog.funnelName }}</strong>?
            </p>
            <div class="flex items-center justify-end gap-3">
              <button @click="deleteDialog.open = false"
                class="px-4 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-[var(--color-glass-hover)] transition-colors">
                Cancel
              </button>
              <button @click="doDelete" :disabled="saving"
                class="px-4 py-2 rounded-xl bg-danger text-white text-sm font-medium hover:bg-danger/90 transition-colors disabled:opacity-50">
                {{ saving ? 'Deleting...' : 'Delete' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted } from 'vue';
import GlassCard from '@/components/shared/GlassCard.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import { useSitesStore } from '@/stores/sites.store';
import { useDateRange } from '@/composables/useDateRange';
import { funnelsApi } from '@/api/funnels.api';
import type { Funnel, FunnelStepPayload } from '@/api/funnels.api';

const sitesStore = useSitesStore();
const { period, date } = useDateRange();

const funnels = ref<Funnel[]>([]);
const selectedFunnel = ref<Funnel | null>(null);
const funnelMetrics = ref<Record<string, unknown> | null>(null);
const loading = ref(false);
const saving = ref(false);
const error = ref<string | null>(null);

const dialog = reactive({ open: false, editing: false, editFunnel: null as Funnel | null });

function emptyStep(): FunnelStepPayload & { required: boolean } {
  return { name: '', pattern_type: 'url', pattern: '', required: false };
}

const form = reactive({
  name: '',
  steps: [emptyStep()] as (FunnelStepPayload & { required: boolean })[],
});

const deleteDialog = reactive({ open: false, funnel: null as Funnel | null, funnelName: '' });

function openAddDialog() {
  form.name = '';
  form.steps = [emptyStep()];
  dialog.editing = false;
  dialog.editFunnel = null;
  dialog.open = true;
}

function openEditDialog(funnel: Funnel) {
  form.name = funnel.name;
  form.steps = funnel.steps.length > 0
    ? funnel.steps.map((s) => ({ name: s.name, pattern_type: s.patternType, pattern: s.pattern, required: s.required }))
    : [emptyStep()];
  dialog.editing = true;
  dialog.editFunnel = funnel;
  dialog.open = true;
}

function closeDialog() {
  dialog.open = false;
}

function addStep() {
  form.steps.push(emptyStep());
}

function removeStep(idx: number) {
  form.steps.splice(idx, 1);
}

function confirmDelete(funnel: Funnel) {
  deleteDialog.funnel = funnel;
  deleteDialog.funnelName = funnel.name;
  deleteDialog.open = true;
}

async function saveForm() {
  const siteId = sitesStore.currentSiteId;
  if (!siteId || !form.name.trim() || form.steps.length === 0) return;

  saving.value = true;
  error.value = null;
  try {
    const steps: FunnelStepPayload[] = form.steps
      .filter((s) => s.name.trim() && s.pattern.trim())
      .map((s) => ({ name: s.name, pattern_type: s.pattern_type, pattern: s.pattern, required: s.required }));

    if (dialog.editing && dialog.editFunnel) {
      const f = dialog.editFunnel;
      if (f.isNonGoalFunnel && f.id) {
        await funnelsApi.updateStandaloneFunnel(siteId, f.id, { funnelName: form.name.trim(), steps });
      } else if (f.goalId) {
        await funnelsApi.updateGoalFunnel(siteId, f.goalId, { steps, isActivated: true });
      }
    } else {
      await funnelsApi.createStandaloneFunnel(siteId, { funnelName: form.name.trim(), steps });
    }
    closeDialog();
    await loadData();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to save funnel';
  } finally {
    saving.value = false;
  }
}

async function doDelete() {
  const siteId = sitesStore.currentSiteId;
  const f = deleteDialog.funnel;
  if (!siteId || !f) return;

  saving.value = true;
  error.value = null;
  try {
    if (f.isNonGoalFunnel && f.id) {
      await funnelsApi.deleteStandaloneFunnel(siteId, f.id);
    } else if (f.goalId) {
      await funnelsApi.deleteGoalFunnel(siteId, f.goalId);
    }
    deleteDialog.open = false;
    if (selectedFunnel.value === f) {
      selectedFunnel.value = null;
      funnelMetrics.value = null;
    }
    await loadData();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to delete funnel';
  } finally {
    saving.value = false;
  }
}

async function selectFunnel(funnel: Funnel) {
  selectedFunnel.value = funnel;
  const siteId = sitesStore.currentSiteId;
  if (!siteId) return;
  try {
    const opts: { idFunnel?: number; idGoal?: number } = {};
    if (funnel.id) opts.idFunnel = funnel.id;
    if (funnel.goalId) opts.idGoal = funnel.goalId;
    funnelMetrics.value = (await funnelsApi.getMetrics(siteId, period.value, date.value, opts)) as Record<string, unknown>;
  } catch {
    funnelMetrics.value = null;
  }
}

async function loadData() {
  const siteId = sitesStore.currentSiteId;
  if (!siteId) return;

  loading.value = true;
  error.value = null;
  try {
    funnels.value = await funnelsApi.getAll(siteId);
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to load funnels';
  } finally {
    loading.value = false;
  }
}

onMounted(() => { if (sitesStore.currentSiteId) loadData(); });
watch(() => sitesStore.currentSiteId, () => {
  selectedFunnel.value = null;
  funnelMetrics.value = null;
  if (sitesStore.currentSiteId) loadData();
});
watch([period, date], () => {
  if (selectedFunnel.value) selectFunnel(selectedFunnel.value);
});
</script>
