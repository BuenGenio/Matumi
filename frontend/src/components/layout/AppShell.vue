<template>
  <div class="flex min-h-screen">
    <Sidebar :is-open="sidebarOpen" @close="sidebarOpen = false" />

    <div class="flex-1 flex flex-col min-w-0">
      <TopBar @toggle-sidebar="sidebarOpen = !sidebarOpen" />

      <main class="flex-1 p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { RouterView } from 'vue-router';
import Sidebar from './Sidebar.vue';
import TopBar from './TopBar.vue';
import { useSitesStore } from '@/stores/sites.store';

const sidebarOpen = ref(false);

const sitesStore = useSitesStore();

onMounted(() => {
  sitesStore.fetchSites();
});
</script>
