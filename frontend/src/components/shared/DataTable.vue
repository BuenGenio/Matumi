<template>
  <div class="overflow-x-auto">
    <table class="w-full text-sm">
      <thead>
        <tr class="border-b border-[var(--color-border-subtle)]">
          <th
            v-for="col in columns"
            :key="col.key"
            class="px-3 py-2.5 text-left text-xs font-semibold text-text-muted uppercase tracking-wider"
            :class="col.align === 'right' ? 'text-right' : ''"
          >
            {{ col.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(row, i) in data"
          :key="i"
          class="border-b border-[var(--color-border-subtle)] hover:bg-[var(--color-surface-soft)] transition-colors"
        >
          <td
            v-for="col in columns"
            :key="col.key"
            class="px-3 py-2.5 text-text-primary"
            :class="col.align === 'right' ? 'text-right tabular-nums' : ''"
          >
            <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">
              {{ row[col.key] }}
            </slot>
          </td>
        </tr>
        <tr v-if="data.length === 0">
          <td :colspan="columns.length" class="px-3 py-8 text-center text-text-muted">
            No data available
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
export interface Column {
  key: string;
  label: string;
  align?: 'left' | 'right';
}

defineProps<{
  columns: Column[];
  data: Record<string, unknown>[];
}>();
</script>
