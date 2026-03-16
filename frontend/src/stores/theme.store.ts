import { computed, ref } from 'vue';
import { defineStore } from 'pinia';

export type ThemeMode = 'auto' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'matumi_theme';
let mediaQuery: MediaQueryList | null = null;
let cleanupListener: (() => void) | null = null;

export const useThemeStore = defineStore('theme', () => {
  const mode = ref<ThemeMode>(
    (typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null) as ThemeMode || 'light'
  );
  const systemTheme = ref<ResolvedTheme>('light');

  const resolvedTheme = computed<ResolvedTheme>(() => {
    if (mode.value === 'auto') {
      return systemTheme.value;
    }

    return mode.value;
  });

  function applyTheme(theme: ResolvedTheme) {
    document.documentElement.classList.remove('theme-light', 'theme-dark');
    document.documentElement.classList.add(theme === 'dark' ? 'theme-dark' : 'theme-light');
    document.documentElement.style.colorScheme = theme;
  }

  function refreshSystemTheme() {
    systemTheme.value = mediaQuery?.matches ? 'dark' : 'light';
    applyTheme(resolvedTheme.value);
  }

  function setMode(nextMode: ThemeMode) {
    mode.value = nextMode;
    window.localStorage.setItem(STORAGE_KEY, nextMode);
    applyTheme(resolvedTheme.value);
  }

  function initialize() {
    if (typeof window === 'undefined') {
      return;
    }

    if (!mediaQuery) {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    }

    cleanupListener?.();

    const listener = () => refreshSystemTheme();
    mediaQuery.addEventListener('change', listener);
    cleanupListener = () => mediaQuery?.removeEventListener('change', listener);

    refreshSystemTheme();
  }

  return {
    mode,
    resolvedTheme,
    setMode,
    initialize,
  };
});
