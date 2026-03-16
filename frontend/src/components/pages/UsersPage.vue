<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-text-primary">Users</h1>
      <button
        @click="openAddDialog"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Add User
      </button>
    </div>

    <div v-if="error" class="glass-card p-4 border-danger/30 bg-danger/5">
      <p class="text-danger text-sm">{{ error }}</p>
    </div>

    <GlassCard>
      <LoadingSpinner v-if="loading && users.length === 0" full-height />
      <DataTable v-else :columns="userColumns" :data="users">
        <template #cell-login="{ row }">
          <div class="flex items-center gap-2">
            <span>{{ row.login }}</span>
            <span v-if="row.isSuperUser" class="inline-flex px-2 py-0.5 rounded-md bg-accent/20 text-accent text-xs">Superuser</span>
          </div>
        </template>
        <template #cell-role="{ row }">
          <div class="flex items-center gap-2">
            <span>{{ row.role }}</span>
            <div v-if="sitesStore.currentSiteId" class="relative">
              <button
                @click="toggleRoleDropdown(String(row.login))"
                class="p-1 rounded hover:bg-[var(--color-glass-hover)] text-text-muted hover:text-text-primary transition-colors"
                title="Change role"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </button>
              <div
                v-if="roleDropdownLogin === String(row.login)"
                class="absolute left-0 top-full mt-1 z-20 min-w-[140px] py-1 rounded-lg glass-card border border-[var(--color-border-subtle)] shadow-lg"
              >
                <button
                  v-for="r in availableRoles"
                  :key="r.id"
                  @click="changeRole(String(row.login), r.id)"
                  class="w-full px-3 py-2 text-left text-sm text-text-primary hover:bg-[var(--color-glass-hover)] transition-colors"
                >
                  {{ r.name }}
                </button>
              </div>
            </div>
          </div>
        </template>
        <template #cell-registered="{ value }">
          {{ value ? new Date(String(value)).toLocaleDateString() : '—' }}
        </template>
        <template #cell-actions="{ row }">
          <button
            @click="confirmDelete(row as unknown as ManagedUser)"
            class="p-1.5 rounded-lg hover:bg-danger/10 text-text-muted hover:text-danger transition-colors"
            title="Delete"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          </button>
        </template>
      </DataTable>
    </GlassCard>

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
            <h2 class="text-lg font-bold text-text-primary">Add User</h2>

            <div class="space-y-4">
              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Login</label>
                <input
                  v-model="form.login"
                  type="text"
                  placeholder="username"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Email</label>
                <input
                  v-model="form.email"
                  type="email"
                  placeholder="user@example.com"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Password</label>
                <input
                  v-model="form.password"
                  type="password"
                  placeholder="••••••••"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Role</label>
                <select
                  v-model="form.access"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
                >
                  <option v-for="r in availableRoles" :key="r.id" :value="r.id">{{ r.name }}</option>
                </select>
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
                :disabled="!form.login.trim() || !form.email.trim() || !form.password || saving"
                class="px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:pointer-events-none"
              >
                {{ saving ? 'Creating...' : 'Create' }}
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
            <h2 class="text-lg font-bold text-text-primary">Delete User</h2>
            <p class="text-sm text-text-secondary">
              Are you sure you want to delete <strong class="text-text-primary">{{ deleteDialog.login }}</strong>?
              This action cannot be undone.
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

    <div v-if="roleDropdownLogin" class="fixed inset-0 z-10" @click="roleDropdownLogin = null" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useSitesStore } from '@/stores/sites.store';
import GlassCard from '@/components/shared/GlassCard.vue';
import DataTable from '@/components/shared/DataTable.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import { usersApi } from '@/api/users.api';
import type { ManagedUser, AvailableRole, CreateUserPayload } from '@/api/users.api';

const sitesStore = useSitesStore();

const users = ref<ManagedUser[]>([]);
const availableRoles = ref<AvailableRole[]>([]);
const loading = ref(false);
const saving = ref(false);
const error = ref<string | null>(null);
const roleDropdownLogin = ref<string | null>(null);

const userColumns = [
  { key: 'login', label: 'Login' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role' },
  { key: 'registered', label: 'Registered' },
  { key: 'actions', label: '', align: 'right' as const },
];

const dialog = reactive({ open: false });
const form = reactive({
  login: '',
  email: '',
  password: '',
  access: 'view',
});

const deleteDialog = reactive({ open: false, login: '' });

function toggleRoleDropdown(login: string) {
  roleDropdownLogin.value = roleDropdownLogin.value === login ? null : login;
}

async function loadUsers() {
  loading.value = true;
  error.value = null;
  try {
    users.value = await usersApi.getAll(sitesStore.currentSiteId ?? undefined);
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to load users';
  } finally {
    loading.value = false;
  }
}

async function loadRoles() {
  try {
    availableRoles.value = await usersApi.getRoles();
    if (availableRoles.value.length && !form.access) {
      form.access = availableRoles.value[0].id;
    }
  } catch {
    availableRoles.value = [];
  }
}

function openAddDialog() {
  form.login = '';
  form.email = '';
  form.password = '';
  form.access = availableRoles.value[0]?.id ?? 'view';
  dialog.open = true;
}

function closeDialog() {
  dialog.open = false;
}

async function saveForm() {
  saving.value = true;
  error.value = null;
  try {
    const payload: CreateUserPayload = {
      login: form.login.trim(),
      email: form.email.trim(),
      password: form.password,
      access: form.access,
      initialIdSite: sitesStore.currentSiteId ?? undefined,
    };
    await usersApi.create(payload);
    closeDialog();
    await loadUsers();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to create user';
  } finally {
    saving.value = false;
  }
}

async function changeRole(login: string, access: string) {
  if (!sitesStore.currentSiteId) return;
  saving.value = true;
  error.value = null;
  roleDropdownLogin.value = null;
  try {
    await usersApi.setAccess(login, access, [sitesStore.currentSiteId]);
    await loadUsers();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to update role';
  } finally {
    saving.value = false;
  }
}

function confirmDelete(user: ManagedUser) {
  deleteDialog.login = user.login;
  deleteDialog.open = true;
}

async function doDelete() {
  saving.value = true;
  error.value = null;
  try {
    await usersApi.remove(deleteDialog.login);
    deleteDialog.open = false;
    await loadUsers();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to delete user';
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  await loadRoles();
  loadUsers();
});
</script>
