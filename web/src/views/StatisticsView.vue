<template>
  <div class="statistics">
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
          <n-statistic label="收入" :value="overview.totalIncome">
            <template #prefix><span style="color: #18a058;">+</span></template>
          </n-statistic>
        </n-card>
      </n-gi>
      <n-gi>
        <n-card size="small">
          <n-statistic label="支出" :value="overview.totalExpense">
            <template #prefix><span style="color: #d03050;">-</span></template>
          </n-statistic>
        </n-card>
      </n-gi>
      <n-gi>
        <n-card size="small">
          <n-statistic label="结余" :value="overview.balance" />
        </n-card>
      </n-gi>
    </n-grid>

    <n-grid :cols="2" :x-gap="16" :y-gap="16">
      <!-- 支出分类排行 -->
      <n-gi>
        <n-card title="支出分类排行" size="small">
          <div v-if="overview.expenseByCategory.length === 0" style="text-align: center; color: #999; padding: 20px;">暂无数据</div>
          <div v-else>
            <div v-for="(cat, idx) in overview.expenseByCategory" :key="cat.name" style="margin-bottom: 12px;">
              <n-space justify="space-between" align="center" style="margin-bottom: 4px;">
                <n-space align="center">
                  <n-tag :type="idx < 3 ? 'error' : 'default'" size="small" round>{{ idx + 1 }}</n-tag>
                  <span>{{ cat.name }}</span>
                </n-space>
                <span style="font-weight: 600;">{{ cat.amount.toFixed(2) }}</span>
              </n-space>
              <n-progress
                type="line"
                :percentage="overview.totalExpense > 0 ? Math.round((cat.amount / overview.totalExpense) * 100) : 0"
                :color="cat.color"
                :show-indicator="false"
                :height="8"
                :border-radius="4"
              />
            </div>
          </div>
        </n-card>
      </n-gi>

      <!-- 每日趋势 -->
      <n-gi>
        <n-card title="每日趋势" size="small">
          <div v-if="dailyTrend.length === 0" style="text-align: center; color: #999; padding: 20px;">暂无数据</div>
          <div v-else style="display: flex; align-items: flex-end; gap: 2px; height: 200px; padding-top: 10px;">
            <div
              v-for="d in dailyTrend"
              :key="d.date"
              :title="`${d.date}\n支出: ${d.expense.toFixed(2)}\n收入: ${d.income.toFixed(2)}`"
              style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px;"
            >
              <div style="display: flex; align-items: flex-end; gap: 1px; height: 170px;">
                <div
                  :style="{
                    width: '8px',
                    height: maxExpense > 0 ? Math.max(2, (d.expense / maxExpense) * 160) + 'px' : '2px',
                    backgroundColor: '#d03050',
                    borderRadius: '2px',
                  }"
                />
                <div
                  :style="{
                    width: '8px',
                    height: maxIncome > 0 ? Math.max(2, (d.income / maxIncome) * 160) + 'px' : '2px',
                    backgroundColor: '#18a058',
                    borderRadius: '2px',
                  }"
                />
              </div>
              <span style="font-size: 10px; color: #999;">{{ d.date.slice(8) }}</span>
            </div>
          </div>
          <n-space justify="center" style="margin-top: 8px;">
            <n-tag size="tiny" :color="{ color: '#d0305020', textColor: '#d03050', borderColor: '#d03050' }">支出</n-tag>
            <n-tag size="tiny" :color="{ color: '#18a05820', textColor: '#18a058', borderColor: '#18a058' }">收入</n-tag>
          </n-space>
        </n-card>
      </n-gi>
    </n-grid>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { ChevronBackOutline, ChevronForwardOutline } from '@vicons/ionicons5';
import dayjs from 'dayjs';
import { getMonthlyOverview, getDailyTrend } from '@/api/statistics';
import type { MonthlyOverview, DailyTrend } from '@/types';

const currentMonth = ref(dayjs().format('YYYY-MM'));
const overview = ref<MonthlyOverview>({ totalIncome: 0, totalExpense: 0, balance: 0, expenseByCategory: [], incomeByCategory: [] });
const dailyTrend = ref<DailyTrend[]>([]);

const maxExpense = computed(() => Math.max(...dailyTrend.value.map((d) => d.expense), 1));
const maxIncome = computed(() => Math.max(...dailyTrend.value.map((d) => d.income), 1));

function changeMonth(delta: number) {
  currentMonth.value = dayjs(currentMonth.value).add(delta, 'month').format('YYYY-MM');
  loadData();
}

async function loadData() {
  try {
    const [overviewRes, trendRes] = await Promise.all([
      getMonthlyOverview(currentMonth.value),
      getDailyTrend(currentMonth.value),
    ]);
    overview.value = overviewRes.data;
    dailyTrend.value = trendRes.data;
  } catch {}
}

onMounted(loadData);
</script>
