<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-text-primary">Email Reports</h1>
      <button
        @click="openAddDialog"
        :disabled="!sitesStore.currentSiteId"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:pointer-events-none"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Create Report
      </button>
    </div>

    <div v-if="!sitesStore.currentSiteId" class="glass-card p-12 text-center">
      <p class="text-text-muted text-sm">Select a site to manage email reports.</p>
    </div>

    <template v-else>
      <div v-if="error" class="glass-card p-4 border-danger/30 bg-danger/5">
        <p class="text-danger text-sm">{{ error }}</p>
      </div>

      <LoadingSpinner v-if="loading && reports.length === 0" full-height />

      <div v-else-if="reports.length === 0" class="glass-card p-12 text-center">
        <svg class="w-12 h-12 mx-auto text-text-muted mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
        </svg>
        <p class="text-text-muted text-sm mb-4">No scheduled reports yet.</p>
        <button @click="openAddDialog" class="text-accent hover:underline text-sm font-medium">
          Create your first report
        </button>
      </div>

      <div v-else class="space-y-4">
        <div
          v-for="report in reports"
          :key="report.id"
          class="glass-card p-5 hover:ring-1 hover:ring-accent/20 transition-all duration-150"
        >
          <div class="flex items-start justify-between gap-4">
            <div class="min-w-0 flex-1">
              <h3 class="text-base font-semibold text-text-primary mb-1">{{ report.description || 'Untitled Report' }}</h3>
              <div class="flex items-center gap-2 flex-wrap text-xs text-text-muted mb-2">
                <span class="inline-flex px-2 py-0.5 rounded-md bg-[var(--color-surface-soft)] text-text-secondary">{{ report.period }}</span>
                <span class="inline-flex px-2 py-0.5 rounded-md bg-[var(--color-surface-soft)] text-text-secondary">{{ report.format }}</span>
              </div>
              <div v-if="report.reports?.length" class="text-xs text-text-muted mb-1">
                Modules: {{ report.reports.join(', ') }}
              </div>
              <div v-if="report.recipients?.length" class="text-xs text-text-muted mb-1">
                Recipients: {{ report.recipients.join(', ') }}
              </div>
              <div class="text-xs text-text-muted mt-2">
                Last sent: {{ report.lastSent ? new Date(report.lastSent).toLocaleString() : 'Never' }}
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button
                @click="sendNow(report)"
                :disabled="sendingId === report.id"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent/10 text-accent text-xs font-medium hover:bg-accent/20 transition-colors disabled:opacity-50"
              >
                {{ sendingId === report.id ? 'Sending...' : 'Send Now' }}
              </button>
              <button
                @click="openEditDialog(report)"
                class="p-1.5 rounded-lg hover:bg-[var(--color-glass-hover)] text-text-muted hover:text-text-primary transition-colors"
                title="Edit"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
                </svg>
              </button>
              <button
                @click="confirmDelete(report)"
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
              {{ dialog.editing ? 'Edit Report' : 'Create Report' }}
            </h2>

            <div class="space-y-4">
              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Description</label>
                <input
                  v-model="form.description"
                  type="text"
                  placeholder="Weekly report"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-medium text-text-secondary mb-1.5">Period</label>
                  <select
                    v-model="form.period"
                    class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
                  >
                    <option value="day">Day</option>
                    <option value="week">Week</option>
                    <option value="month">Month</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-medium text-text-secondary mb-1.5">Hour (0–23)</label>
                  <input
                    v-model.number="form.hour"
                    type="number"
                    min="0"
                    max="23"
                    class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
                  />
                </div>
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Format</label>
                <select
                  v-model="form.format"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
                >
                  <option value="html">HTML</option>
                  <option value="pdf">PDF</option>
                  <option value="csv">CSV</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Reports (comma-separated module names)</label>
                <input
                  v-model="form.reports"
                  type="text"
                  placeholder="VisitsSummary, UserCountry"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Recipients (one per line)</label>
                <textarea
                  v-model="form.recipients"
                  rows="4"
                  placeholder="user@example.com"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 resize-none"
                />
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
                :disabled="!form.reports.trim() || saving"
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
            <h2 class="text-lg font-bold text-text-primary">Delete Report</h2>
            <p class="text-sm text-text-secondary">
              Are you sure you want to delete <strong class="text-text-primary">{{ deleteDialog.description || 'this report' }}</strong>?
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
import { useSitesStore } from '@/stores/sites.store';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import { reportsApi } from '@/api/reports.api';
import type { ScheduledReport, CreateReportPayload } from '@/api/reports.api';

const sitesStore = useSitesStore();

const reports = ref<ScheduledReport[]>([]);
const loading = ref(false);
const saving = ref(false);
const sendingId = ref<number | null>(null);
const error = ref<string | null>(null);

const dialog = reactive({ open: false, editing: false, editId: null as number | null });
const form = reactive({
  description: '',
  period: 'week',
  hour: 8,
  format: 'html',
  reports: '',
  recipients: '',
});

const deleteDialog = reactive({ open: false, reportId: 0, description: '' });

function resetForm() {
  form.description = '';
  form.period = 'week';
  form.hour = 8;
  form.format = 'html';
  form.reports = '';
  form.recipients = '';
}

function openAddDialog() {
  resetForm();
  dialog.editing = false;
  dialog.editId = null;
  dialog.open = true;
}

function openEditDialog(report: ScheduledReport) {
  form.description = report.description;
  form.period = report.period;
  form.hour = report.hour;
  form.format = report.format;
  form.reports = report.reports?.join(', ') ?? '';
  form.recipients = report.recipients?.join('\n') ?? '';
  dialog.editing = true;
  dialog.editId = report.id;
  dialog.open = true;
}

function closeDialog() {
  dialog.open = false;
}

async function loadReports() {
  if (!sitesStore.currentSiteId) return;
  loading.value = true;
  error.value = null;
  try {
    reports.value = await reportsApi.getAll(sitesStore.currentSiteId);
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to load reports';
  } finally {
    loading.value = false;
  }
}

async function saveForm() {
  if (!sitesStore.currentSiteId) return;
  const reportsList = form.reports.split(',').map((s) => s.trim()).filter(Boolean);
  if (!reportsList.length) return;
  saving.value = true;
  error.value = null;
  try {
    const payload: CreateReportPayload = {
      description: form.description || undefined,
      period: form.period,
      hour: form.hour,
      reportFormat: form.format,
      reports: reportsList,
      recipients: form.recipients.split('\n').map((s) => s.trim()).filter(Boolean),
    };
    if (dialog.editing && dialog.editId) {
      await reportsApi.update(sitesStore.currentSiteId, dialog.editId, payload);
    } else {
      await reportsApi.create(sitesStore.currentSiteId, payload);
    }
    closeDialog();
    await loadReports();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to save report';
  } finally {
    saving.value = false;
  }
}

async function sendNow(report: ScheduledReport) {
  if (!sitesStore.currentSiteId) return;
  sendingId.value = report.id;
  error.value = null;
  try {
    await reportsApi.send(sitesStore.currentSiteId, report.id);
    await loadReports();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to send report';
  } finally {
    sendingId.value = null;
  }
}

function confirmDelete(report: ScheduledReport) {
  deleteDialog.reportId = report.id;
  deleteDialog.description = report.description || 'Untitled Report';
  deleteDialog.open = true;
}

async function doDelete() {
  if (!sitesStore.currentSiteId) return;
  saving.value = true;
  error.value = null;
  try {
    await reportsApi.remove(sitesStore.currentSiteId, deleteDialog.reportId);
    deleteDialog.open = false;
    await loadReports();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to delete report';
  } finally {
    saving.value = false;
  }
}

onMounted(loadReports);

watch(() => sitesStore.currentSiteId, loadReports);
</script>
