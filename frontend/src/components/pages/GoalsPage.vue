<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-text-primary">Goals</h1>
        <p class="text-sm text-text-muted mt-0.5">Track conversions and measure goal performance.</p>
      </div>
      <button
        @click="openAddDialog"
        :disabled="!sitesStore.currentSiteId"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:pointer-events-none"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Add Goal
      </button>
    </div>

    <div v-if="!sitesStore.currentSiteId" class="glass-card p-12 text-center">
      <p class="text-text-muted text-sm">Select a site to manage goals.</p>
    </div>

    <template v-else>
      <div v-if="error" class="glass-card p-4 border-danger/30 bg-danger/5">
        <p class="text-danger text-sm">{{ error }}</p>
      </div>

      <LoadingSpinner v-if="loading && !overviewMetrics" full-height />

      <template v-else>
        <GlassCard title="Overview">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div class="bg-[var(--color-surface-soft)] rounded-xl p-4">
              <div class="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Conversions</div>
              <div class="text-2xl font-bold text-text-primary tabular-nums">{{ overviewMetrics?.conversions ?? 0 }}</div>
            </div>
            <div class="bg-[var(--color-surface-soft)] rounded-xl p-4">
              <div class="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Conversion Rate</div>
              <div class="text-2xl font-bold text-text-primary tabular-nums">{{ overviewMetrics?.conversionRate ?? '0%' }}</div>
            </div>
            <div class="bg-[var(--color-surface-soft)] rounded-xl p-4">
              <div class="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Revenue</div>
              <div class="text-2xl font-bold text-text-primary tabular-nums">${{ (overviewMetrics?.revenue ?? 0).toFixed(2) }}</div>
            </div>
          </div>
        </GlassCard>

        <div class="space-y-4">
          <h2 class="text-base font-semibold text-text-primary">Goals</h2>
          <LoadingSpinner v-if="loading" />
          <div v-else-if="goals.length === 0" class="glass-card p-12 text-center">
            <svg class="w-12 h-12 mx-auto text-text-muted mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p class="text-text-muted text-sm mb-4">No goals yet.</p>
            <button @click="openAddDialog" class="text-accent hover:underline text-sm font-medium">
              Add your first goal
            </button>
          </div>
          <div v-else class="grid gap-4">
            <div
              v-for="goal in goals"
              :key="goal.id"
              class="glass-card p-5 hover:ring-1 hover:ring-accent/20 transition-all duration-150"
            >
              <div class="flex items-start justify-between gap-4">
                <div class="min-w-0 flex-1">
                  <h3 class="text-base font-semibold text-text-primary mb-1">{{ goal.name }}</h3>
                  <div class="flex items-center gap-2 flex-wrap text-xs text-text-muted mb-2">
                    <span class="inline-flex px-2 py-0.5 rounded-md bg-[var(--color-surface-soft)] text-text-secondary">{{ goal.matchAttribute }}</span>
                    <span>{{ goal.pattern || '—' }}</span>
                  </div>
                  <div v-if="goal.revenue > 0" class="text-xs text-text-muted">
                    Revenue: ${{ goal.revenue.toFixed(2) }}
                  </div>
                  <div class="flex items-center gap-4 mt-3 text-xs text-text-muted">
                    <span class="tabular-nums">{{ goalMetricsMap[goal.id]?.conversions ?? 0 }} conversions</span>
                    <span class="tabular-nums">{{ goalMetricsMap[goal.id]?.conversionRate ?? '0%' }} rate</span>
                    <span v-if="(goalMetricsMap[goal.id]?.revenue ?? 0) > 0" class="tabular-nums">${{ (goalMetricsMap[goal.id]?.revenue ?? 0).toFixed(2) }} revenue</span>
                  </div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <button
                    @click="openEditDialog(goal)"
                    class="p-1.5 rounded-lg hover:bg-[var(--color-glass-hover)] text-text-muted hover:text-text-primary transition-colors"
                    title="Edit"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                    </svg>
                  </button>
                  <button
                    @click="confirmDelete(goal)"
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
              {{ dialog.editing ? 'Edit Goal' : 'Add Goal' }}
            </h2>

            <div class="space-y-4">
              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Name *</label>
                <input
                  v-model="form.name"
                  type="text"
                  placeholder="e.g. Newsletter signup"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Match Attribute</label>
                <select
                  v-model="form.matchAttribute"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
                >
                  <option value="url">url</option>
                  <option value="title">title</option>
                  <option value="file">file</option>
                  <option value="external_website">external_website</option>
                  <option value="manually">manually</option>
                  <option value="event_category">event_category</option>
                  <option value="event_action">event_action</option>
                  <option value="event_name">event_name</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Pattern</label>
                <input
                  v-model="form.pattern"
                  type="text"
                  placeholder="e.g. /thank-you"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Pattern Type</label>
                <select
                  v-model="form.patternType"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
                >
                  <option value="contains">contains</option>
                  <option value="exact">exact</option>
                  <option value="regex">regex</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Revenue</label>
                <input
                  v-model.number="form.revenue"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div class="flex items-center gap-6">
                <label class="inline-flex items-center gap-2 text-sm text-text-secondary cursor-pointer">
                  <input v-model="form.caseSensitive" type="checkbox" class="accent-accent w-4 h-4" />
                  Case Sensitive
                </label>
                <label class="inline-flex items-center gap-2 text-sm text-text-secondary cursor-pointer">
                  <input v-model="form.allowMultiple" type="checkbox" class="accent-accent w-4 h-4" />
                  Allow Multiple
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
            <h2 class="text-lg font-bold text-text-primary">Delete Goal</h2>
            <p class="text-sm text-text-secondary">
              Are you sure you want to delete <strong class="text-text-primary">{{ deleteDialog.goalName }}</strong>?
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
                :disabled="saving"
                class="px-4 py-2 rounded-xl bg-danger text-white text-sm font-medium hover:bg-danger/90 transition-colors disabled:opacity-50"
              >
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
import { goalsApi } from '@/api/goals.api';
import type { Goal, GoalMetrics, CreateGoalPayload } from '@/api/goals.api';

const sitesStore = useSitesStore();
const { period, date } = useDateRange();

const goals = ref<Goal[]>([]);
const overviewMetrics = ref<GoalMetrics | null>(null);
const goalMetricsMap = ref<Record<number, GoalMetrics>>({});
const loading = ref(false);
const saving = ref(false);
const error = ref<string | null>(null);

const dialog = reactive({ open: false, editing: false, editId: null as number | null });
const form = reactive({
  name: '',
  matchAttribute: 'url',
  pattern: '',
  patternType: 'contains',
  revenue: 0 as number,
  caseSensitive: false,
  allowMultiple: false,
});

const deleteDialog = reactive({ open: false, goalId: 0, goalName: '' });

function resetForm() {
  form.name = '';
  form.matchAttribute = 'url';
  form.pattern = '';
  form.patternType = 'contains';
  form.revenue = 0;
  form.caseSensitive = false;
  form.allowMultiple = false;
}

function openAddDialog() {
  resetForm();
  dialog.editing = false;
  dialog.editId = null;
  dialog.open = true;
}

function openEditDialog(goal: Goal) {
  form.name = goal.name;
  form.matchAttribute = goal.matchAttribute;
  form.pattern = goal.pattern;
  form.patternType = goal.patternType;
  form.revenue = goal.revenue ?? 0;
  form.caseSensitive = goal.caseSensitive;
  form.allowMultiple = goal.allowMultiple;
  dialog.editing = true;
  dialog.editId = goal.id;
  dialog.open = true;
}

function closeDialog() {
  dialog.open = false;
}

async function saveForm() {
  const siteId = sitesStore.currentSiteId;
  if (!siteId || !form.name.trim()) return;

  saving.value = true;
  error.value = null;
  try {
    const payload: CreateGoalPayload = {
      name: form.name.trim(),
      matchAttribute: form.matchAttribute,
      pattern: form.pattern,
      patternType: form.patternType,
      caseSensitive: form.caseSensitive,
      allowMultiple: form.allowMultiple,
      revenue: form.revenue > 0 ? form.revenue : undefined,
    };
    if (dialog.editing && dialog.editId) {
      await goalsApi.update(siteId, dialog.editId, payload);
    } else {
      await goalsApi.create(siteId, payload);
    }
    closeDialog();
    await loadData();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to save goal';
  } finally {
    saving.value = false;
  }
}

function confirmDelete(goal: Goal) {
  deleteDialog.goalId = goal.id;
  deleteDialog.goalName = goal.name;
  deleteDialog.open = true;
}

async function doDelete() {
  const siteId = sitesStore.currentSiteId;
  if (!siteId) return;

  saving.value = true;
  error.value = null;
  try {
    await goalsApi.remove(siteId, deleteDialog.goalId);
    deleteDialog.open = false;
    await loadData();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to delete goal';
  } finally {
    saving.value = false;
  }
}

async function loadData() {
  const siteId = sitesStore.currentSiteId;
  if (!siteId) return;

  loading.value = true;
  error.value = null;
  try {
    const [goalsList, metrics] = await Promise.all([
      goalsApi.getAll(siteId),
      goalsApi.getMetrics(siteId, period.value, date.value),
    ]);
    goals.value = goalsList;
    overviewMetrics.value = metrics;

    const map: Record<number, GoalMetrics> = {};
    for (const goal of goalsList) {
      const m = await goalsApi.getMetrics(siteId, period.value, date.value, goal.id);
      map[goal.id] = m;
    }
    goalMetricsMap.value = map;
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to load goals';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  if (sitesStore.currentSiteId) loadData();
});

watch(() => sitesStore.currentSiteId, () => {
  if (sitesStore.currentSiteId) loadData();
});

watch([period, date], () => {
  if (sitesStore.currentSiteId) loadData();
});
</script>
