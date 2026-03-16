<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-text-primary">Segments</h1>
      <button
        @click="openAddDialog"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Create Segment
      </button>
    </div>

    <div v-if="error" class="glass-card p-4 border-danger/30 bg-danger/5">
      <p class="text-danger text-sm">{{ error }}</p>
    </div>

    <LoadingSpinner v-if="loading" full-height />

    <div v-else-if="segments.length === 0" class="glass-card p-12 text-center">
      <svg class="w-12 h-12 mx-auto text-text-muted mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" />
      </svg>
      <p class="text-text-muted text-sm mb-4">No segments defined yet.</p>
      <button @click="openAddDialog" class="text-accent hover:underline text-sm font-medium">
        Create your first segment
      </button>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="segment in segments"
        :key="segment.id"
        class="glass-card p-5 hover:ring-1 hover:ring-accent/20 transition-all duration-150"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="min-w-0 flex-1">
            <h3 class="text-base font-semibold text-text-primary mb-2">{{ segment.name }}</h3>
            <div class="font-mono text-xs text-text-muted bg-[var(--color-surface-soft)] px-2 py-1 rounded mb-2 break-all">
              {{ segment.definition }}
            </div>
            <p class="text-xs text-text-muted">
              Created {{ new Date(segment.created).toLocaleDateString() }}
            </p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button
              @click="openEditDialog(segment)"
              class="p-1.5 rounded-lg hover:bg-[var(--color-glass-hover)] text-text-muted hover:text-text-primary transition-colors"
              title="Edit"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
              </svg>
            </button>
            <button
              @click="confirmDelete(segment)"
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
              {{ dialog.editing ? 'Edit Segment' : 'Create Segment' }}
            </h2>

            <div class="space-y-4">
              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Name *</label>
                <input
                  v-model="form.name"
                  type="text"
                  placeholder="Segment name"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Definition *</label>
                <input
                  v-model="form.definition"
                  type="text"
                  placeholder="browserCode==FF;countryCode==US"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm font-mono placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <label class="inline-flex items-center gap-2 text-sm text-text-secondary cursor-pointer">
                <input v-model="form.autoArchive" type="checkbox" class="accent-accent w-4 h-4" />
                Auto Archive
              </label>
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
                :disabled="!form.name || !form.definition || saving"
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
            <h2 class="text-lg font-bold text-text-primary">Delete Segment</h2>
            <p class="text-sm text-text-secondary">
              Are you sure you want to delete <strong class="text-text-primary">{{ deleteDialog.name }}</strong>?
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
import { ref, reactive, onMounted, watch } from 'vue';
import { segmentsApi } from '@/api/segments.api';
import type { Segment, CreateSegmentPayload } from '@/api/segments.api';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import { useSitesStore } from '@/stores/sites.store';

const sitesStore = useSitesStore();

const loading = ref(false);
const saving = ref(false);
const error = ref<string | null>(null);
const segments = ref<Segment[]>([]);

const dialog = reactive({ open: false, editing: false, editId: null as number | null });
const form = reactive({
  name: '',
  definition: '',
  autoArchive: false,
});

const deleteDialog = reactive({ open: false, id: 0, name: '' });

function resetForm() {
  form.name = '';
  form.definition = '';
  form.autoArchive = false;
}

function openAddDialog() {
  resetForm();
  dialog.editing = false;
  dialog.editId = null;
  dialog.open = true;
}

function openEditDialog(segment: Segment) {
  form.name = segment.name;
  form.definition = segment.definition;
  form.autoArchive = segment.autoArchive;
  dialog.editing = true;
  dialog.editId = segment.id;
  dialog.open = true;
}

function closeDialog() {
  dialog.open = false;
}

async function saveForm() {
  const siteId = sitesStore.currentSiteId;
  if (!form.name || !form.definition) return;

  saving.value = true;
  error.value = null;
  try {
    const payload: CreateSegmentPayload = {
      name: form.name,
      definition: form.definition,
      autoArchive: form.autoArchive,
    };
    if (siteId) payload.idSite = siteId;

    if (dialog.editing && dialog.editId) {
      await segmentsApi.update(dialog.editId, payload);
    } else {
      await segmentsApi.create(payload);
    }
    closeDialog();
    await fetchSegments();
  } catch (err: any) {
    error.value = err?.response?.data?.error || 'Failed to save segment';
  } finally {
    saving.value = false;
  }
}

function confirmDelete(segment: Segment) {
  deleteDialog.id = segment.id;
  deleteDialog.name = segment.name;
  deleteDialog.open = true;
}

async function doDelete() {
  saving.value = true;
  error.value = null;
  try {
    await segmentsApi.remove(deleteDialog.id);
    deleteDialog.open = false;
    await fetchSegments();
  } catch (err: any) {
    error.value = err?.response?.data?.error || 'Failed to delete segment';
  } finally {
    saving.value = false;
  }
}

async function fetchSegments() {
  const siteId = sitesStore.currentSiteId;
  loading.value = true;
  error.value = null;
  try {
    segments.value = await segmentsApi.getAll(siteId ?? undefined);
  } catch (err: any) {
    error.value = err?.response?.data?.error || 'Failed to fetch segments';
  } finally {
    loading.value = false;
  }
}

onMounted(fetchSegments);
watch(() => sitesStore.currentSiteId, fetchSegments);
</script>
