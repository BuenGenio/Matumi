<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-text-primary">Heatmaps & Session Recordings</h1>
        <p class="text-sm text-text-muted mt-0.5">Visualize user clicks, scrolls, and replay sessions.</p>
      </div>
      <div class="flex items-center gap-2">
        <button
          @click="openAddHeatmapDialog"
          :disabled="!sitesStore.currentSiteId"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:pointer-events-none"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Heatmap
        </button>
        <button
          @click="openAddRecordingDialog"
          :disabled="!sitesStore.currentSiteId"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm font-medium hover:bg-[var(--color-glass-hover)] transition-colors disabled:opacity-50 disabled:pointer-events-none"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Recording
        </button>
      </div>
    </div>

    <div v-if="!sitesStore.currentSiteId" class="glass-card p-12 text-center">
      <p class="text-text-muted text-sm">Select a site to manage heatmaps and recordings.</p>
    </div>

    <template v-else>
      <div v-if="error" class="glass-card p-4 border-danger/30 bg-danger/5">
        <p class="text-danger text-sm">{{ error }}</p>
      </div>

      <LoadingSpinner v-if="loading && !heatmaps.length && !recordings.length" full-height />

      <template v-else>
        <!-- Tabs -->
        <div class="flex gap-1 bg-[var(--color-surface-soft)] rounded-xl p-1 w-fit">
          <button
            @click="tab = 'heatmaps'"
            class="px-4 py-2 rounded-lg text-sm font-medium transition-all"
            :class="tab === 'heatmaps' ? 'bg-accent/15 text-accent-light' : 'text-text-muted hover:text-text-primary'"
          >
            Heatmaps ({{ heatmaps.length }})
          </button>
          <button
            @click="tab = 'recordings'"
            class="px-4 py-2 rounded-lg text-sm font-medium transition-all"
            :class="tab === 'recordings' ? 'bg-accent/15 text-accent-light' : 'text-text-muted hover:text-text-primary'"
          >
            Recordings ({{ recordings.length }})
          </button>
        </div>

        <!-- Heatmaps List -->
        <template v-if="tab === 'heatmaps'">
          <div v-if="heatmaps.length === 0" class="glass-card p-12 text-center">
            <svg class="w-12 h-12 mx-auto text-text-muted mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1A3.75 3.75 0 0012 18z" />
            </svg>
            <p class="text-text-muted text-sm mb-4">No heatmaps yet.</p>
            <button @click="openAddHeatmapDialog" class="text-accent hover:underline text-sm font-medium">
              Create your first heatmap
            </button>
          </div>
          <div v-else class="grid gap-4">
            <div
              v-for="hm in heatmaps"
              :key="hm.id"
              class="glass-card p-5 hover:ring-1 hover:ring-accent/20 transition-all duration-150"
            >
              <div class="flex items-start justify-between gap-4">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-2 mb-1">
                    <h3 class="text-base font-semibold text-text-primary">{{ hm.name }}</h3>
                    <span
                      class="inline-flex px-2 py-0.5 rounded-md text-[11px] font-medium"
                      :class="statusClass(hm.status)"
                    >
                      {{ hm.status }}
                    </span>
                  </div>
                  <div class="flex items-center gap-4 text-xs text-text-muted">
                    <span>Sample: {{ hm.sampleLimit }} / {{ hm.sampleRate }}%</span>
                    <span>Created: {{ formatDate(hm.dateCreated) }}</span>
                  </div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button
                    v-if="hm.status === 'active'"
                    @click="toggleHeatmapStatus(hm, 'pause')"
                    class="p-1.5 rounded-lg hover:bg-[var(--color-glass-hover)] text-text-muted hover:text-text-primary transition-colors"
                    title="Pause"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
                    </svg>
                  </button>
                  <button
                    v-if="hm.status === 'paused'"
                    @click="toggleHeatmapStatus(hm, 'resume')"
                    class="p-1.5 rounded-lg hover:bg-[var(--color-glass-hover)] text-text-muted hover:text-text-primary transition-colors"
                    title="Resume"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
                    </svg>
                  </button>
                  <button
                    @click="openEditHeatmapDialog(hm)"
                    class="p-1.5 rounded-lg hover:bg-[var(--color-glass-hover)] text-text-muted hover:text-text-primary transition-colors"
                    title="Edit"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                    </svg>
                  </button>
                  <button
                    @click="confirmDeleteHeatmap(hm)"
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

        <!-- Recordings List -->
        <template v-if="tab === 'recordings'">
          <div v-if="recordings.length === 0" class="glass-card p-12 text-center">
            <svg class="w-12 h-12 mx-auto text-text-muted mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
            </svg>
            <p class="text-text-muted text-sm mb-4">No session recordings yet.</p>
            <button @click="openAddRecordingDialog" class="text-accent hover:underline text-sm font-medium">
              Create your first recording
            </button>
          </div>
          <div v-else class="grid gap-4">
            <div
              v-for="rec in recordings"
              :key="rec.id"
              class="glass-card p-5 hover:ring-1 hover:ring-accent/20 transition-all duration-150"
            >
              <div class="flex items-start justify-between gap-4">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-2 mb-1">
                    <h3 class="text-base font-semibold text-text-primary">{{ rec.name }}</h3>
                    <span
                      class="inline-flex px-2 py-0.5 rounded-md text-[11px] font-medium"
                      :class="statusClass(rec.status)"
                    >
                      {{ rec.status }}
                    </span>
                  </div>
                  <div class="flex items-center gap-4 text-xs text-text-muted">
                    <span>Sample: {{ rec.sampleLimit }} / {{ rec.sampleRate }}%</span>
                    <span v-if="rec.minSessionTime > 0">Min time: {{ rec.minSessionTime }}s</span>
                    <span>Keystrokes: {{ rec.captureKeystrokes ? 'Yes' : 'No' }}</span>
                    <span>Created: {{ formatDate(rec.dateCreated) }}</span>
                  </div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button
                    v-if="rec.status === 'active'"
                    @click="toggleRecordingStatus(rec, 'pause')"
                    class="p-1.5 rounded-lg hover:bg-[var(--color-glass-hover)] text-text-muted hover:text-text-primary transition-colors"
                    title="Pause"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
                    </svg>
                  </button>
                  <button
                    v-if="rec.status === 'paused'"
                    @click="toggleRecordingStatus(rec, 'resume')"
                    class="p-1.5 rounded-lg hover:bg-[var(--color-glass-hover)] text-text-muted hover:text-text-primary transition-colors"
                    title="Resume"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
                    </svg>
                  </button>
                  <button
                    @click="openEditRecordingDialog(rec)"
                    class="p-1.5 rounded-lg hover:bg-[var(--color-glass-hover)] text-text-muted hover:text-text-primary transition-colors"
                    title="Edit"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                    </svg>
                  </button>
                  <button
                    @click="confirmDeleteRecording(rec)"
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
      </template>
    </template>

    <!-- Heatmap Dialog -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-if="hmDialog.open" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-[var(--color-overlay)]" @click="hmDialog.open = false" />
          <div class="relative w-full max-w-lg glass-card p-6 space-y-5 z-10 max-h-[85vh] overflow-y-auto">
            <h2 class="text-lg font-bold text-text-primary">
              {{ hmDialog.editing ? 'Edit Heatmap' : 'Add Heatmap' }}
            </h2>
            <div class="space-y-4">
              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Name *</label>
                <input v-model="hmForm.name" type="text" placeholder="e.g. Homepage clicks"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40" />
              </div>
              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Target Page URL *</label>
                <input v-model="hmForm.pageUrl" type="text" placeholder="e.g. https://example.com/"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40" />
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-medium text-text-secondary mb-1.5">Sample Limit</label>
                  <input v-model.number="hmForm.sampleLimit" type="number" min="1"
                    class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40" />
                </div>
                <div>
                  <label class="block text-xs font-medium text-text-secondary mb-1.5">Sample Rate (%)</label>
                  <input v-model.number="hmForm.sampleRate" type="number" min="1" max="100"
                    class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40" />
                </div>
              </div>
            </div>
            <div class="flex items-center justify-end gap-3 pt-2">
              <button @click="hmDialog.open = false"
                class="px-4 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-[var(--color-glass-hover)] transition-colors">
                Cancel
              </button>
              <button @click="saveHeatmap" :disabled="!hmForm.name.trim() || !hmForm.pageUrl.trim() || saving"
                class="px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:pointer-events-none">
                {{ saving ? 'Saving...' : hmDialog.editing ? 'Update' : 'Create' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Recording Dialog -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-if="recDialog.open" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-[var(--color-overlay)]" @click="recDialog.open = false" />
          <div class="relative w-full max-w-lg glass-card p-6 space-y-5 z-10 max-h-[85vh] overflow-y-auto">
            <h2 class="text-lg font-bold text-text-primary">
              {{ recDialog.editing ? 'Edit Recording' : 'Add Recording' }}
            </h2>
            <div class="space-y-4">
              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Name *</label>
                <input v-model="recForm.name" type="text" placeholder="e.g. Checkout flow recording"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40" />
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-medium text-text-secondary mb-1.5">Sample Limit</label>
                  <input v-model.number="recForm.sampleLimit" type="number" min="1"
                    class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40" />
                </div>
                <div>
                  <label class="block text-xs font-medium text-text-secondary mb-1.5">Sample Rate (%)</label>
                  <input v-model.number="recForm.sampleRate" type="number" min="1" max="100"
                    class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40" />
                </div>
              </div>
              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Min Session Time (seconds)</label>
                <input v-model.number="recForm.minSessionTime" type="number" min="0"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40" />
              </div>
              <div class="flex items-center gap-6">
                <label class="inline-flex items-center gap-2 text-sm text-text-secondary cursor-pointer">
                  <input v-model="recForm.requiresActivity" type="checkbox" class="accent-accent w-4 h-4" />
                  Requires Activity
                </label>
                <label class="inline-flex items-center gap-2 text-sm text-text-secondary cursor-pointer">
                  <input v-model="recForm.captureKeystrokes" type="checkbox" class="accent-accent w-4 h-4" />
                  Capture Keystrokes
                </label>
              </div>
            </div>
            <div class="flex items-center justify-end gap-3 pt-2">
              <button @click="recDialog.open = false"
                class="px-4 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-[var(--color-glass-hover)] transition-colors">
                Cancel
              </button>
              <button @click="saveRecording" :disabled="!recForm.name.trim() || saving"
                class="px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:pointer-events-none">
                {{ saving ? 'Saving...' : recDialog.editing ? 'Update' : 'Create' }}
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
            <h2 class="text-lg font-bold text-text-primary">Delete {{ deleteDialog.type === 'heatmap' ? 'Heatmap' : 'Recording' }}</h2>
            <p class="text-sm text-text-secondary">
              Are you sure you want to delete <strong class="text-text-primary">{{ deleteDialog.name }}</strong>?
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
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import { useSitesStore } from '@/stores/sites.store';
import { heatmapsApi } from '@/api/heatmaps.api';
import type { Heatmap, SessionRecording } from '@/api/heatmaps.api';

const sitesStore = useSitesStore();

const tab = ref<'heatmaps' | 'recordings'>('heatmaps');
const heatmaps = ref<Heatmap[]>([]);
const recordings = ref<SessionRecording[]>([]);
const loading = ref(false);
const saving = ref(false);
const error = ref<string | null>(null);

const hmDialog = reactive({ open: false, editing: false, editId: null as number | null });
const hmForm = reactive({ name: '', pageUrl: '', sampleLimit: 1000, sampleRate: 5 });

const recDialog = reactive({ open: false, editing: false, editId: null as number | null });
const recForm = reactive({ name: '', sampleLimit: 1000, sampleRate: 10, minSessionTime: 0, requiresActivity: true, captureKeystrokes: true });

const deleteDialog = reactive({ open: false, type: '' as 'heatmap' | 'recording', id: 0, name: '' });

function statusClass(status: string) {
  if (status === 'active') return 'bg-emerald-500/15 text-emerald-400';
  if (status === 'paused') return 'bg-amber-500/15 text-amber-400';
  return 'bg-[var(--color-surface-soft)] text-text-muted';
}

function formatDate(d: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function openAddHeatmapDialog() {
  hmForm.name = ''; hmForm.pageUrl = ''; hmForm.sampleLimit = 1000; hmForm.sampleRate = 5;
  hmDialog.editing = false; hmDialog.editId = null; hmDialog.open = true;
}

function openEditHeatmapDialog(hm: Heatmap) {
  hmForm.name = hm.name;
  hmForm.pageUrl = Array.isArray(hm.matchPageRules) && hm.matchPageRules.length > 0
    ? String((hm.matchPageRules[0] as Record<string, string>)?.value ?? '')
    : '';
  hmForm.sampleLimit = hm.sampleLimit; hmForm.sampleRate = hm.sampleRate;
  hmDialog.editing = true; hmDialog.editId = hm.id; hmDialog.open = true;
}

function openAddRecordingDialog() {
  recForm.name = ''; recForm.sampleLimit = 1000; recForm.sampleRate = 10;
  recForm.minSessionTime = 0; recForm.requiresActivity = true; recForm.captureKeystrokes = true;
  recDialog.editing = false; recDialog.editId = null; recDialog.open = true;
}

function openEditRecordingDialog(rec: SessionRecording) {
  recForm.name = rec.name; recForm.sampleLimit = rec.sampleLimit; recForm.sampleRate = rec.sampleRate;
  recForm.minSessionTime = rec.minSessionTime; recForm.requiresActivity = rec.requiresActivity;
  recForm.captureKeystrokes = rec.captureKeystrokes;
  recDialog.editing = true; recDialog.editId = rec.id; recDialog.open = true;
}

function confirmDeleteHeatmap(hm: Heatmap) {
  deleteDialog.type = 'heatmap'; deleteDialog.id = hm.id; deleteDialog.name = hm.name; deleteDialog.open = true;
}

function confirmDeleteRecording(rec: SessionRecording) {
  deleteDialog.type = 'recording'; deleteDialog.id = rec.id; deleteDialog.name = rec.name; deleteDialog.open = true;
}

async function saveHeatmap() {
  const siteId = sitesStore.currentSiteId;
  if (!siteId || !hmForm.name.trim() || !hmForm.pageUrl.trim()) return;
  saving.value = true; error.value = null;
  try {
    const matchPageRules = [{ attribute: 'url', type: 'equals', value: hmForm.pageUrl.trim(), inverted: '0' }];
    if (hmDialog.editing && hmDialog.editId) {
      await heatmapsApi.updateHeatmap(siteId, hmDialog.editId, { name: hmForm.name.trim(), matchPageRules, sampleLimit: hmForm.sampleLimit, sampleRate: hmForm.sampleRate });
    } else {
      await heatmapsApi.createHeatmap(siteId, { name: hmForm.name.trim(), matchPageRules, sampleLimit: hmForm.sampleLimit, sampleRate: hmForm.sampleRate });
    }
    hmDialog.open = false;
    await loadData();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to save heatmap';
  } finally { saving.value = false; }
}

async function saveRecording() {
  const siteId = sitesStore.currentSiteId;
  if (!siteId || !recForm.name.trim()) return;
  saving.value = true; error.value = null;
  try {
    const payload = {
      name: recForm.name.trim(),
      sampleLimit: recForm.sampleLimit,
      sampleRate: recForm.sampleRate,
      minSessionTime: recForm.minSessionTime,
      requiresActivity: recForm.requiresActivity,
      captureKeystrokes: recForm.captureKeystrokes,
    };
    if (recDialog.editing && recDialog.editId) {
      await heatmapsApi.updateRecording(siteId, recDialog.editId, payload);
    } else {
      await heatmapsApi.createRecording(siteId, payload);
    }
    recDialog.open = false;
    await loadData();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to save recording';
  } finally { saving.value = false; }
}

async function doDelete() {
  const siteId = sitesStore.currentSiteId;
  if (!siteId) return;
  saving.value = true; error.value = null;
  try {
    if (deleteDialog.type === 'heatmap') {
      await heatmapsApi.deleteHeatmap(siteId, deleteDialog.id);
    } else {
      await heatmapsApi.deleteRecording(siteId, deleteDialog.id);
    }
    deleteDialog.open = false;
    await loadData();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to delete';
  } finally { saving.value = false; }
}

async function toggleHeatmapStatus(hm: Heatmap, action: 'pause' | 'resume') {
  const siteId = sitesStore.currentSiteId;
  if (!siteId) return;
  error.value = null;
  try {
    if (action === 'pause') await heatmapsApi.pauseHeatmap(siteId, hm.id);
    else await heatmapsApi.resumeHeatmap(siteId, hm.id);
    await loadData();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || `Failed to ${action} heatmap`;
  }
}

async function toggleRecordingStatus(rec: SessionRecording, action: 'pause' | 'resume') {
  const siteId = sitesStore.currentSiteId;
  if (!siteId) return;
  error.value = null;
  try {
    if (action === 'pause') await heatmapsApi.pauseRecording(siteId, rec.id);
    else await heatmapsApi.resumeRecording(siteId, rec.id);
    await loadData();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || `Failed to ${action} recording`;
  }
}

async function loadData() {
  const siteId = sitesStore.currentSiteId;
  if (!siteId) return;
  loading.value = true; error.value = null;
  try {
    const [hm, rec] = await Promise.all([
      heatmapsApi.getHeatmaps(siteId),
      heatmapsApi.getRecordings(siteId),
    ]);
    heatmaps.value = hm;
    recordings.value = rec;
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to load heatmaps & recordings';
  } finally { loading.value = false; }
}

onMounted(() => { if (sitesStore.currentSiteId) loadData(); });
watch(() => sitesStore.currentSiteId, () => { if (sitesStore.currentSiteId) loadData(); });
</script>
