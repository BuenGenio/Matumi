import { defineStore } from 'pinia';
import { ref } from 'vue';
import { journeysApi } from '@/api/journeys.api';
import type {
  JourneyTransitions,
  VisitorJourneyProfile,
  VisitorSummary,
} from '@/types/analytics';

export const useJourneysStore = defineStore('journeys', () => {
  const transitions = ref<JourneyTransitions | null>(null);
  const visitors = ref<VisitorSummary[]>([]);
  const visitorProfile = ref<VisitorJourneyProfile | null>(null);
  const loadingTransitions = ref(false);
  const loadingVisitors = ref(false);
  const loadingProfile = ref(false);
  const error = ref<string | null>(null);

  async function fetchTransitionsByUrl(siteId: number, pageUrl: string, period: string, date: string) {
    loadingTransitions.value = true;
    error.value = null;

    try {
      transitions.value = await journeysApi.getTransitionsByUrl(siteId, pageUrl, period, date);
    } catch (err) {
      transitions.value = null;
      error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
        || 'Failed to load page transitions';
    } finally {
      loadingTransitions.value = false;
    }
  }

  async function fetchTransitionsByTitle(siteId: number, pageTitle: string, period: string, date: string) {
    loadingTransitions.value = true;
    error.value = null;

    try {
      transitions.value = await journeysApi.getTransitionsByTitle(siteId, pageTitle, period, date);
    } catch (err) {
      transitions.value = null;
      error.value = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
        || 'Failed to load page transitions';
    } finally {
      loadingTransitions.value = false;
    }
  }

  async function fetchVisitors(siteId: number, count = 20) {
    loadingVisitors.value = true;

    try {
      visitors.value = await journeysApi.getVisitors(siteId, count);
    } finally {
      loadingVisitors.value = false;
    }
  }

  async function fetchVisitorProfile(siteId: number, visitorId: string, limitVisits = 10) {
    loadingProfile.value = true;

    try {
      visitorProfile.value = await journeysApi.getVisitorProfile(siteId, visitorId, limitVisits);
    } finally {
      loadingProfile.value = false;
    }
  }

  return {
    transitions,
    visitors,
    visitorProfile,
    loadingTransitions,
    loadingVisitors,
    loadingProfile,
    error,
    fetchTransitionsByUrl,
    fetchTransitionsByTitle,
    fetchVisitors,
    fetchVisitorProfile,
  };
});
