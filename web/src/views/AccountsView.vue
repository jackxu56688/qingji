<template>
  <div class="accounts">
    <!-- 资产概览 -->
    <n-grid :cols="3" :x-gap="16" :y-gap="16" style="margin-bottom: 24px;">
      <n-gi>
        <n-card size="small">
          <n-statistic label="总资产" :value="summary.totalAssets" />
        </n-card>
      </n-gi>
      <n-gi>
        <n-card size="small">
          <n-statistic label="总负债" :value="summary.totalLiabilities">
            <template #prefix><span style="color: #d03050;">-</span></template>
          </n-statistic>
        </n-card>
      </n-gi>
      <n-gi>
        <n-card size="small">
          <n-statistic label="净资产" :value="summary.netAssets">
            <template #prefix><span :style="{ color: summary.netAssets >= 0 ? '#18a058' : '#d03050' }">{{ summary.netAssets >= 0 ? '+' : '-' }}</span></template>
          </n-statistic>
        </n-card>
      </n-gi>
    </n-grid>

    <!-- 账户列表 -->
    <n-card title="我的账户">
      <template #header-extra>
        <n-button type="primary" size="small" @click="showAddModal = true">添加账户</n-button>
      </template>

      <n-spin :show="loading">
        <template v-if="accounts.length === 0">
          <n-empty description="暂无账户" style="padding: 40px 0;" />
        </template>
        <n-grid v-else :cols="3" :x-gap="16" :y-gap="16">
          <n-gi v-for="a in accounts" :key="a.id">
            <n-card size="small" hoverable>
              <n-space vertical>
                <n-space justify="space-between" align="center">
                  <span style="font-weight: 600;">{{ a.name }}</span>
                  <n-tag size="small" :type="a.type === 'CREDIT_CARD' ? 'error' : 'default'">{{ accountTypeLabel[a.type] || a.type }}</n-tag>
                </n-space>
                <span style="font-size: 24px; font-weight: 700; color: #4A90D9;">{{ a.balance.toFixed(2) }}</span>
                <n-space>
                  <n-popconfirm @positive-click="handleDelete(a.id)">
                    <template #trigger>
                      <n-button text type="error" size="tiny">删除</n-button>
                    </template>
                    确定删除该账户吗？
                  </n-popconfirm>
                </n-space>
              </n-space>
            </n-card>
          </n-gi>
        </n-grid>
      </n-spin>
    </n-card>

    <!-- 添加账户弹窗 -->
    <n-modal v-model:show="showAddModal" preset="dialog" title="添加账户">
      <n-form :model="addForm" label-placement="top" style="margin-top: 16px;">
        <n-form-item label="账户名称">
          <n-input v-model:value="addForm.name" placeholder="如：招商银行" />
        </n-form-item>
        <n-form-item label="账户类型">
          <n-select v-model:value="addForm.type" :options="accountTypeOptions" placeholder="选择类型" />
        </n-form-item>
        <n-form-item label="初始余额">
          <n-input-number v-model:value="addForm.balance" :precision="2" placeholder="0.00" style="width: 100%;" />
        </n-form-item>
      </n-form>
      <template #action>
        <n-space>
          <n-button @click="showAddModal = false">取消</n-button>
          <n-button type="primary" :loading="submitting" @click="handleAdd">确认</n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useMessage } from 'naive-ui';
import { listAccounts, getAccountSummary, createAccount, deleteAccount } from '@/api/account';
import type { Account, AccountSummary } from '@/types';

const message = useMessage();
const loading = ref(false);
const accounts = ref<Account[]>([]);
const summary = ref<AccountSummary>({ totalAssets: 0, totalLiabilities: 0, netAssets: 0, byType: {} });
const showAddModal = ref(false);
const submitting = ref(false);

const addForm = ref({ name: '', type: 'CASH', balance: 0 });

const accountTypeOptions = [
  { label: '现金', value: 'CASH' },
  { label: '微信', value: 'WECHAT' },
  { label: '支付宝', value: 'ALIPAY' },
  { label: '银行卡', value: 'BANK_CARD' },
  { label: '信用卡', value: 'CREDIT_CARD' },
  { label: '其他', value: 'OTHER' },
];

const accountTypeLabel: Record<string, string> = {
  CASH: '现金',
  WECHAT: '微信',
  ALIPAY: '支付宝',
  BANK_CARD: '银行卡',
  CREDIT_CARD: '信用卡',
  OTHER: '其他',
};

async function loadData() {
  loading.value = true;
  try {
    const [accRes, sumRes] = await Promise.all([listAccounts(), getAccountSummary()]);
    accounts.value = accRes.data;
    summary.value = sumRes.data;
  } catch {} finally {
    loading.value = false;
  }
}

async function handleAdd() {
  if (!addForm.value.name) {
    message.warning('请输入账户名称');
    return;
  }
  submitting.value = true;
  try {
    await createAccount(addForm.value);
    message.success('添加成功');
    showAddModal.value = false;
    addForm.value = { name: '', type: 'CASH', balance: 0 };
    loadData();
  } catch (err: any) {
    message.error(err.message || '添加失败');
  } finally {
    submitting.value = false;
  }
}

async function handleDelete(id: string) {
  try {
    await deleteAccount(id);
    message.success('删除成功');
    loadData();
  } catch (err: any) {
    message.error(err.message || '删除失败');
  }
}

onMounted(loadData);
</script>
