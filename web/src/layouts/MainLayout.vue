<template>
  <n-layout has-sider style="height: 100vh">
    <n-layout-sider
      bordered
      collapse-mode="width"
      :collapsed-width="64"
      :width="200"
      :collapsed="collapsed"
      show-trigger
      @collapse="collapsed = true"
      @expand="collapsed = false"
    >
      <div class="logo">
        <span v-if="!collapsed">轻记</span>
        <span v-else>轻</span>
      </div>
      <n-menu
        :collapsed="collapsed"
        :collapsed-width="64"
        :collapsed-icon-size="22"
        :options="menuOptions"
        :value="currentRoute"
        @update:value="handleMenuClick"
      />
    </n-layout-sider>
    <n-layout>
      <n-layout-header bordered style="height: 56px; display: flex; align-items: center; justify-content: space-between; padding: 0 24px;">
        <span style="font-size: 16px; font-weight: 600;">{{ currentTitle }}</span>
        <n-space align="center">
          <span style="font-size: 14px; color: #666;">{{ authStore.user?.nickname }}</span>
          <n-button quaternary size="small" @click="handleLogout">退出</n-button>
        </n-space>
      </n-layout-header>
      <n-layout-content content-style="padding: 24px;">
        <router-view />
      </n-layout-content>
    </n-layout>
  </n-layout>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { NIcon } from 'naive-ui';
import {
  HomeOutline,
  AddCircleOutline,
  ListOutline,
  StatsChartOutline,
  WalletOutline,
  SettingsOutline,
} from '@vicons/ionicons5';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const collapsed = ref(false);

function renderIcon(icon: any) {
  return () => h(NIcon, null, { default: () => h(icon) });
}

const menuOptions = [
  { label: '仪表盘', key: 'Dashboard', icon: renderIcon(HomeOutline) },
  { label: '记一笔', key: 'AddTransaction', icon: renderIcon(AddCircleOutline) },
  { label: '账单', key: 'Transactions', icon: renderIcon(ListOutline) },
  { label: '统计', key: 'Statistics', icon: renderIcon(StatsChartOutline) },
  { label: '账户', key: 'Accounts', icon: renderIcon(WalletOutline) },
  { label: '设置', key: 'Settings', icon: renderIcon(SettingsOutline) },
];

const currentRoute = computed(() => route.name as string);

const currentTitle = computed(() => {
  const found = menuOptions.find((m) => m.key === currentRoute.value);
  return found?.label || '轻记';
});

function handleMenuClick(key: string) {
  router.push({ name: key });
}

function handleLogout() {
  authStore.logout();
  router.push('/login');
}
</script>

<style scoped>
.logo {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  color: #4A90D9;
  border-bottom: 1px solid var(--n-border-color, #efeff5);
}
</style>
