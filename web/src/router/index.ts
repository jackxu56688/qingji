import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/LoginView.vue'),
      meta: { guest: true },
    },
    {
      path: '/',
      component: () => import('@/layouts/MainLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'Dashboard',
          component: () => import('@/views/DashboardView.vue'),
        },
        {
          path: 'add',
          name: 'AddTransaction',
          component: () => import('@/views/AddTransactionView.vue'),
        },
        {
          path: 'transactions',
          name: 'Transactions',
          component: () => import('@/views/TransactionListView.vue'),
        },
        {
          path: 'statistics',
          name: 'Statistics',
          component: () => import('@/views/StatisticsView.vue'),
        },
        {
          path: 'accounts',
          name: 'Accounts',
          component: () => import('@/views/AccountsView.vue'),
        },
        {
          path: 'settings',
          name: 'Settings',
          component: () => import('@/views/SettingsView.vue'),
        },
      ],
    },
  ],
});

router.beforeEach((to) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.isLoggedIn) {
    return { name: 'Login' };
  }

  if (to.meta.guest && authStore.isLoggedIn) {
    return { name: 'Dashboard' };
  }
});

export default router;
