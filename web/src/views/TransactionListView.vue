<template>
  <div class="transaction-list">
    <n-card title="账单列表">
      <!-- 筛选栏 -->
      <template #header-extra>
        <n-space>
          <n-select
            v-model:value="filters.type"
            :options="typeOptions"
            placeholder="全部类型"
            clearable
            style="width: 120px;"
          />
          <n-date-picker
            v-model:formatted-value="filters.startDate"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="开始日期"
            clearable
            style="width: 140px;"
          />
          <n-date-picker
            v-model:formatted-value="filters.endDate"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="结束日期"
            clearable
            style="width: 140px;"
          />
          <n-button @click="loadData">查询</n-button>
        </n-space>
      </template>

      <n-spin :show="loading">
        <template v-if="transactions.length === 0">
          <n-empty description="暂无账单" style="padding: 40px 0;" />
        </template>
        <n-list v-else hoverable>
          <n-list-item v-for="t in transactions" :key="t.id">
            <template #prefix>
              <n-avatar :style="{ backgroundColor: t.category.color }" round size="small">
                {{ t.category.name.charAt(0) }}
              </n-avatar>
            </template>
            <n-thing>
              <template #header>
                <span>{{ t.category.name }}</span>
                <n-tag v-if="t.note" size="tiny" type="info" style="margin-left: 8px;">{{ t.note }}</n-tag>
                <n-tag v-for="tag in t.tags" :key="tag.id" size="tiny" :color="{ color: tag.color + '20', textColor: tag.color, borderColor: tag.color }" style="margin-left: 4px;">
                  {{ tag.name }}
                </n-tag>
              </template>
              <template #description>{{ t.date }} · {{ t.account.name }}</template>
            </n-thing>
            <template #suffix>
              <n-space align="center">
                <span :style="{ color: t.type === 'INCOME' ? '#18a058' : '#d03050', fontWeight: 600, minWidth: '80px', textAlign: 'right' }">
                  {{ t.type === 'INCOME' ? '+' : '-' }}{{ t.amount.toFixed(2) }}
                </span>
                <n-popconfirm @positive-click="handleDelete(t.id)">
                  <template #trigger>
                    <n-button text type="error" size="tiny">删除</n-button>
                  </template>
                  确定删除这条账单吗？
                </n-popconfirm>
              </n-space>
            </template>
          </n-list-item>
        </n-list>

        <!-- 分页 -->
        <n-space justify="center" style="margin-top: 16px;" v-if="total > pageSize">
          <n-pagination
            v-model:page="page"
            :page-count="Math.ceil(total / pageSize)"
            @update:page="loadData"
          />
        </n-space>
      </n-spin>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useMessage } from 'naive-ui';
import { listTransactions, deleteTransaction } from '@/api/transaction';
import type { Transaction } from '@/types';

const message = useMessage();
const loading = ref(false);
const transactions = ref<Transaction[]>([]);
const total = ref(0);
const page = ref(1);
const pageSize = 20;

const filters = ref({
  type: null as string | null,
  startDate: null as string | null,
  endDate: null as string | null,
});

const typeOptions = [
  { label: '支出', value: 'EXPENSE' },
  { label: '收入', value: 'INCOME' },
];

async function loadData() {
  loading.value = true;
  try {
    const res = await listTransactions({
      page: page.value,
      pageSize,
      type: (filters.value.type as 'INCOME' | 'EXPENSE') || undefined,
      startDate: filters.value.startDate || undefined,
      endDate: filters.value.endDate || undefined,
    });
    transactions.value = res.data.list;
    total.value = res.data.total;
  } catch {} finally {
    loading.value = false;
  }
}

async function handleDelete(id: string) {
  try {
    await deleteTransaction(id);
    message.success('删除成功');
    loadData();
  } catch (err: any) {
    message.error(err.message || '删除失败');
  }
}

onMounted(loadData);
</script>
