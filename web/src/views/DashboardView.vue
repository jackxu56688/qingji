<template>
  <div class="dashboard">
    <!-- 月份选择 -->
    <n-space align="center" style="margin-bottom: 20px;">
      <n-button text @click="changeMonth(-1)">
        <template #icon><n-icon><ChevronBackOutline /></n-icon></template>
      </n-button>
      <span style="font-size: 18px; font-weight: 600; min-width: 120px; text-align: center;">{{ currentMonth }}</span>
      <n-button text @click="changeMonth(1)">
        <template #icon><n-icon><ChevronForwardOutline /></n-icon></template>
      </n-button>
    </n-space>

    <!-- 收支概览 -->
    <n-grid :cols="3" :x-gap="16" :y-gap="16" style="margin-bottom: 24px;">
      <n-gi>
        <n-card size="small">
          <n-statistic label="本月收入" :value="overview.totalIncome">
            <template #prefix><span style="color: #18a058;">+</span></template>
          </n-statistic>
        </n-card>
      </n-gi>
      <n-gi>
        <n-card size="small">
          <n-statistic label="本月支出" :value="overview.totalExpense">
            <template #prefix><span style="color: #d03050;">-</span></template>
          </n-statistic>
        </n-card>
      </n-gi>
      <n-gi>
        <n-card size="small">
          <n-statistic label="本月结余" :value="overview.balance">
            <template #prefix><span :style="{ color: overview.balance >= 0 ? '#18a058' : '#d03050' }">{{ overview.balance >= 0 ? '+' : '-' }}</span></template>
          </n-statistic>
        </n-card>
      </n-gi>
    </n-grid>

    <!-- 快捷记账按钮 -->
    <n-button type="primary" size="large" block style="margin-bottom: 24px;" @click="$router.push('/add')">
      记一笔
    </n-button>

    <!-- 最近账单 -->
    <n-card title="最近账单" size="small">
      <n-spin :show="loadingRecent">
        <div v-if="recentTransactions.length === 0" style="text-align: center; color: #999; padding: 20px;">
          暂无账单，快去记一笔吧
        </div>
        <n-list v-else hoverable>
          <n-list-item v-for="t in recentTransactions" :key="t.id">
            <template #prefix>
              <n-avatar :style="{ backgroundColor: t.category.color }" round size="small">
                {{ t.category.name.charAt(0) }}
              </n-avatar>
            </template>
            <n-thing>
              <template #header>
                <span>{{ t.category.name }}</span>
                <n-tag v-if="t.note" size="tiny" type="info" style="margin-left: 8px;">{{ t.note }}</n-tag>
              </template>
              <template #description>{{ t.date }} · {{ t.account.name }}</template>
            </n-thing>
            <template #suffix>
              <span :style="{ color: t.type === 'INCOME' ? '#18a058' : '#d03050', fontWeight: 600 }">
                {{ t.type === 'INCOME' ? '+' : '-' }}{{ t.amount.toFixed(2) }}
              </span>
            </template>
          </n-list-item>
        </n-list>
      </n-spin>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { ChevronBackOutline, ChevronForwardOutline } from '@vicons/ionicons5';
import dayjs from 'dayjs';
import { getMonthlyOverview } from '@/api/statistics';
import { getRecentTransactions } from '@/api/transaction';
import type { Transaction, MonthlyOverview } from '@/types';

const currentMonth = ref(dayjs().format('YYYY-MM'));
const overview = ref<MonthlyOverview>({ totalIncome: 0, totalExpense: 0, balance: 0, expenseByCategory: [], incomeByCategory: [] });
const recentTransactions = ref<Transaction[]>([]);
const loadingRecent = ref(false);

function changeMonth(delta: number) {
  currentMonth.value = dayjs(currentMonth.value).add(delta, 'month').format('YYYY-MM');
  loadOverview();
}

async function loadOverview() {
  try {
    const res = await getMonthlyOverview(currentMonth.value);
    overview.value = res.data;
  } catch {}
}

async function loadRecent() {
  loadingRecent.value = true;
  try {
    const res = await getRecentTransactions(10);
    recentTransactions.value = res.data;
  } catch {} finally {
    loadingRecent.value = false;
  }
}

onMounted(() => {
  loadOverview();
  loadRecent();
});
</script>
