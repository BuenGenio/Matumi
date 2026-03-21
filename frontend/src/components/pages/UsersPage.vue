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

    <div class="flex items-center gap-3">
      <div class="relative flex-1 max-w-sm">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search users..."
          class="w-full pl-10 pr-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
          @input="debouncedSearch"
        />
      </div>
    </div>

    <div v-if="error" class="glass-card p-4 border-danger/30 bg-danger/5">
      <p class="text-danger text-sm">{{ error }}</p>
    </div>
    <div v-if="success" class="glass-card p-4 border-green-500/30 bg-green-500/5">
      <p class="text-green-600 dark:text-green-400 text-sm">{{ success }}</p>
    </div>

    <GlassCard>
      <LoadingSpinner v-if="loading && users.length === 0" full-height />
      <DataTable v-else :columns="userColumns" :data="users">
        <template #cell-login="{ row }">
          <div class="flex items-center gap-2">
            <span class="font-medium">{{ row.login }}</span>
            <span v-if="row.isSuperUser" class="inline-flex px-2 py-0.5 rounded-md bg-accent/20 text-accent text-xs font-medium">Super User</span>
            <span v-if="row.uses2fa" class="inline-flex px-1.5 py-0.5 rounded-md bg-green-500/15 text-green-600 dark:text-green-400 text-xs">2FA</span>
          </div>
          <div class="text-xs text-text-muted mt-0.5">{{ row.email }}</div>
        </template>
        <template #cell-role="{ row }">
          <div class="flex items-center gap-2">
            <span
              class="inline-flex px-2.5 py-1 rounded-md text-xs font-medium"
              :class="roleClass(String(row.role))"
            >{{ roleName(String(row.role)) }}</span>
            <div v-if="sitesStore.currentSiteId && !row.isSuperUser" class="relative">
              <button
                @click="toggleRoleDropdown(String(row.login))"
                class="p-1 rounded hover:bg-[var(--color-glass-hover)] text-text-muted hover:text-text-primary transition-colors"
                title="Change role"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" />
                </svg>
              </button>
              <div
                v-if="roleDropdownLogin === String(row.login)"
                class="absolute left-0 top-full mt-1 z-20 min-w-[160px] py-1 rounded-lg glass-card border border-[var(--color-border-subtle)] shadow-lg"
              >
                <button
                  v-for="r in availableRoles"
                  :key="r.id"
                  @click="changeRole(String(row.login), r.id)"
                  class="w-full px-3 py-2 text-left text-sm text-text-primary hover:bg-[var(--color-glass-hover)] transition-colors flex items-center justify-between"
                  :class="{ 'bg-accent/5 font-medium': r.id === row.role }"
                >
                  <span>{{ r.name }}</span>
                  <svg v-if="r.id === row.role" class="w-4 h-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </template>
        <template #cell-lastSeen="{ value }">
          <span class="text-sm text-text-muted">{{ value ? timeAgo(String(value)) : 'Never' }}</span>
        </template>
        <template #cell-registered="{ value }">
          <span class="text-sm text-text-muted">{{ value ? new Date(String(value)).toLocaleDateString() : '—' }}</span>
        </template>
        <template #cell-actions="{ row }">
          <div class="flex items-center gap-1 justify-end">
            <button
              @click="openEditDialog(row as unknown as ManagedUser)"
              class="p-1.5 rounded-lg hover:bg-[var(--color-glass-hover)] text-text-muted hover:text-text-primary transition-colors"
              title="Edit user"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" />
              </svg>
            </button>
            <button
              @click="confirmDelete(row as unknown as ManagedUser)"
              class="p-1.5 rounded-lg hover:bg-danger/10 text-text-muted hover:text-danger transition-colors"
              title="Delete user"
              :disabled="row.login === currentUserLogin"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </button>
          </div>
        </template>
      </DataTable>
    </GlassCard>

    <!-- Add User Dialog -->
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
                  v-model="addForm.login"
                  type="text"
                  placeholder="username"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Email</label>
                <input
                  v-model="addForm.email"
                  type="email"
                  placeholder="user@example.com"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Password</label>
                <input
                  v-model="addForm.password"
                  type="password"
                  placeholder="••••••••"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Initial Role</label>
                <select
                  v-model="addForm.access"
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
              >Cancel</button>
              <button
                @click="saveAddForm"
                :disabled="!addForm.login.trim() || !addForm.email.trim() || !addForm.password || saving"
                class="px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:pointer-events-none"
              >{{ saving ? 'Creating...' : 'Create' }}</button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Edit User Dialog -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-if="editDialog.open" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-[var(--color-overlay)]" @click="editDialog.open = false" />
          <div class="relative w-full max-w-lg glass-card p-6 space-y-5 z-10 max-h-[85vh] overflow-y-auto">
            <h2 class="text-lg font-bold text-text-primary">Edit User — {{ editForm.login }}</h2>

            <div class="space-y-4">
              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">Email</label>
                <input
                  v-model="editForm.email"
                  type="email"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-text-secondary mb-1.5">New Password <span class="text-text-muted">(leave blank to keep current)</span></label>
                <input
                  v-model="editForm.password"
                  type="password"
                  placeholder="••••••••"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--color-surface-soft)] border border-[var(--color-border-subtle)] text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div class="flex items-center gap-3 py-2">
                <label class="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    v-model="editForm.isSuperUser"
                    class="sr-only peer"
                  />
                  <div class="w-9 h-5 bg-[var(--color-surface-soft)] peer-focus:ring-2 peer-focus:ring-accent/40 rounded-full peer peer-checked:bg-accent after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full border border-[var(--color-border-subtle)]"></div>
                </label>
                <span class="text-sm text-text-primary">Super User Access</span>
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 pt-2">
              <button
                @click="editDialog.open = false"
                class="px-4 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-[var(--color-glass-hover)] transition-colors"
              >Cancel</button>
              <button
                @click="saveEditForm"
                :disabled="saving"
                class="px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:pointer-events-none"
              >{{ saving ? 'Saving...' : 'Save Changes' }}</button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Delete Confirmation Dialog -->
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
              >Cancel</button>
              <button
                @click="doDelete"
                :disabled="saving"
                class="px-4 py-2 rounded-xl bg-danger text-white text-sm font-medium hover:bg-danger/90 transition-colors disabled:opacity-50"
              >{{ saving ? 'Deleting...' : 'Delete' }}</button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <div v-if="roleDropdownLogin" class="fixed inset-0 z-10" @click="roleDropdownLogin = null" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { useSitesStore } from '@/stores/sites.store';
import { useAuthStore } from '@/stores/auth.store';
import GlassCard from '@/components/shared/GlassCard.vue';
import DataTable from '@/components/shared/DataTable.vue';
import LoadingSpinner from '@/components/shared/LoadingSpinner.vue';
import { usersApi } from '@/api/users.api';
import type { ManagedUser, AvailableRole, CreateUserPayload } from '@/api/users.api';

const sitesStore = useSitesStore();
const authStore = useAuthStore();

const currentUserLogin = computed(() => authStore.user?.login ?? '');

const users = ref<ManagedUser[]>([]);
const availableRoles = ref<AvailableRole[]>([]);
const loading = ref(false);
const saving = ref(false);
const error = ref<string | null>(null);
const success = ref<string | null>(null);
const roleDropdownLogin = ref<string | null>(null);
const searchQuery = ref('');
let searchTimeout: ReturnType<typeof setTimeout> | null = null;

const userColumns = [
  { key: 'login', label: 'User' },
  { key: 'role', label: 'Role' },
  { key: 'lastSeen', label: 'Last Seen' },
  { key: 'registered', label: 'Registered' },
  { key: 'actions', label: '', align: 'right' as const },
];

const dialog = reactive({ open: false });
const addForm = reactive({ login: '', email: '', password: '', access: 'view' });

const editDialog = reactive({ open: false });
const editForm = reactive({ login: '', email: '', password: '', isSuperUser: false, originalSuperUser: false });

const deleteDialog = reactive({ open: false, login: '' });

function roleClass(role: string): string {
  switch (role) {
    case 'admin': return 'bg-orange-500/15 text-orange-600 dark:text-orange-400';
    case 'write': return 'bg-blue-500/15 text-blue-600 dark:text-blue-400';
    case 'view': return 'bg-green-500/15 text-green-600 dark:text-green-400';
    default: return 'bg-[var(--color-surface-soft)] text-text-muted';
  }
}

function roleName(role: string): string {
  const found = availableRoles.value.find((r) => r.id === role);
  return found?.name ?? role;
}

function timeAgo(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString();
}

function toggleRoleDropdown(login: string) {
  roleDropdownLogin.value = roleDropdownLogin.value === login ? null : login;
}

function showSuccess(msg: string) {
  success.value = msg;
  setTimeout(() => { success.value = null; }, 3000);
}

function debouncedSearch() {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => loadUsers(), 300);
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
    if (availableRoles.value.length && !addForm.access) {
      addForm.access = availableRoles.value[0].id;
    }
  } catch {
    availableRoles.value = [];
  }
}

function openAddDialog() {
  addForm.login = '';
  addForm.email = '';
  addForm.password = '';
  addForm.access = availableRoles.value[0]?.id ?? 'view';
  dialog.open = true;
}

function closeDialog() {
  dialog.open = false;
}

function openEditDialog(user: ManagedUser) {
  editForm.login = user.login;
  editForm.email = user.email;
  editForm.password = '';
  editForm.isSuperUser = user.isSuperUser;
  editForm.originalSuperUser = user.isSuperUser;
  editDialog.open = true;
}

async function saveAddForm() {
  saving.value = true;
  error.value = null;
  try {
    const payload: CreateUserPayload = {
      login: addForm.login.trim(),
      email: addForm.email.trim(),
      password: addForm.password,
      access: addForm.access,
      initialIdSite: sitesStore.currentSiteId ?? undefined,
    };
    await usersApi.create(payload);
    closeDialog();
    showSuccess(`User "${addForm.login}" created successfully`);
    await loadUsers();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to create user';
  } finally {
    saving.value = false;
  }
}

async function saveEditForm() {
  saving.value = true;
  error.value = null;
  try {
    const updates: { email?: string; password?: string } = {};
    if (editForm.email) updates.email = editForm.email;
    if (editForm.password) updates.password = editForm.password;
    if (Object.keys(updates).length > 0) {
      await usersApi.updateUser(editForm.login, updates);
    }
    if (editForm.isSuperUser !== editForm.originalSuperUser) {
      await usersApi.setSuperUser(editForm.login, editForm.isSuperUser);
    }
    editDialog.open = false;
    showSuccess(`User "${editForm.login}" updated successfully`);
    await loadUsers();
  } catch (err) {
    error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to update user';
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
    showSuccess(`Role for "${login}" changed to "${roleName(access)}"`);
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
    showSuccess(`User "${deleteDialog.login}" deleted`);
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
