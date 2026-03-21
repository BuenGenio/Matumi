import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/components/auth/LoginPage.vue'),
      meta: { guest: true },
    },
    {
      path: '/',
      component: () => import('@/components/layout/AppShell.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'dashboard',
          component: () => import('@/components/dashboard/DashboardPage.vue'),
        },
        {
          path: 'realtime',
          name: 'realtime',
          component: () => import('@/components/pages/RealtimePage.vue'),
        },
        {
          path: 'pages',
          name: 'pages',
          component: () => import('@/components/pages/PagesPage.vue'),
        },
        {
          path: 'locations',
          name: 'locations',
          component: () => import('@/components/pages/LocationsPage.vue'),
        },
        {
          path: 'devices',
          name: 'devices',
          component: () => import('@/components/pages/DevicesPage.vue'),
        },
        {
          path: 'journeys',
          name: 'journeys',
          component: () => import('@/components/pages/JourneysPage.vue'),
        },
        {
          path: 'events',
          name: 'events',
          component: () => import('@/components/pages/EventsPage.vue'),
        },
        {
          path: 'campaigns',
          name: 'campaigns',
          component: () => import('@/components/pages/CampaignsPage.vue'),
        },
        {
          path: 'goals',
          name: 'goals',
          component: () => import('@/components/pages/GoalsPage.vue'),
        },
        {
          path: 'retention',
          name: 'retention',
          component: () => import('@/components/pages/RetentionPage.vue'),
        },
        {
          path: 'segments',
          name: 'segments',
          component: () => import('@/components/pages/SegmentsPage.vue'),
        },
        {
          path: 'reports',
          name: 'reports',
          component: () => import('@/components/pages/ReportsPage.vue'),
        },
        {
          path: 'heatmaps',
          name: 'heatmaps',
          component: () => import('@/components/pages/HeatmapsPage.vue'),
        },
        {
          path: 'funnels',
          name: 'funnels',
          component: () => import('@/components/pages/FunnelsPage.vue'),
        },
        {
          path: 'dimensions',
          name: 'dimensions',
          component: () => import('@/components/pages/DimensionsPage.vue'),
        },
        {
          path: 'users',
          name: 'users',
          component: () => import('@/components/pages/UsersPage.vue'),
        },
        {
          path: 'sites',
          name: 'sites',
          component: () => import('@/components/pages/SitesPage.vue'),
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
});

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore();

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login' });
  } else if (to.meta.guest && auth.isAuthenticated) {
    next({ name: 'dashboard' });
  } else {
    next();
  }
});

export { router };
