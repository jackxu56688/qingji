<template>
  <div class="add-transaction">
    <n-card title="记一笔">
      <n-form ref="formRef" :model="form" :rules="rules" label-placement="top">
        <!-- 收入/支出切换 -->
        <n-form-item label="类型">
          <n-radio-group v-model:value="form.type">
            <n-radio-button value="EXPENSE">支出</n-radio-button>
            <n-radio-button value="INCOME">收入</n-radio-button>
          </n-radio-group>
        </n-form-item>

        <!-- 金额 -->
        <n-form-item label="金额" path="amount">
          <n-input-number
            v-model:value="form.amount"
            :min="0.01"
            :precision="2"
            placeholder="0.00"
            style="width: 100%;"
            :prefix="form.type === 'INCOME' ? '+' : '-'"
          />
        </n-form-item>

        <!-- 分类 -->
        <n-form-item label="分类" path="categoryId">
          <n-select
            v-model:value="form.categoryId"
            :options="categoryOptions"
            placeholder="选择分类"
          />
        </n-form-item>

        <!-- 账户 -->
        <n-form-item label="账户" path="accountId">
          <n-select
            v-model:value="form.accountId"
            :options="accountOptions"
            placeholder="选择账户"
          />
        </n-form-item>

        <!-- 日期 -->
        <n-form-item label="日期" path="date">
          <n-date-picker
            v-model:formatted-value="form.date"
            type="date"
            value-format="YYYY-MM-DD"
            style="width: 100%;"
          />
        </n-form-item>

        <!-- 备注 -->
        <n-form-item label="备注">
          <n-input v-model:value="form.note" type="textarea" placeholder="选填" :rows="2" maxlength="500" show-count />
        </n-form-item>

        <!-- 标签 -->
        <n-form-item label="标签">
          <n-select
            v-model:value="form.tagIds"
            :options="tagOptions"
            multiple
            placeholder="选择标签（可选）"
          />
        </n-form-item>

        <n-button type="primary" block :loading="submitting" @click="handleSubmit">
          保存
        </n-button>
      </n-form>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useMessage } from 'naive-ui';
import dayjs from 'dayjs';
import { createTransaction } from '@/api/transaction';
import { useCategoryStore } from '@/stores/category';
import { useAccountStore } from '@/stores/account';
import { listTags } from '@/api/budget';
import type { Tag } from '@/types';

const router = useRouter();
const message = useMessage();
const categoryStore = useCategoryStore();
const accountStore = useAccountStore();

const form = ref({
  type: 'EXPENSE' as 'INCOME' | 'EXPENSE',
  amount: null as number | null,
  categoryId: null as string | null,
  accountId: null as string | null,
  date: dayjs().format('YYYY-MM-DD'),
  note: '',
  tagIds: [] as string[],
});

const tags = ref<Tag[]>([]);
const submitting = ref(false);

const rules = {
  amount: { required: true, type: 'number', message: '请输入金额', trigger: 'blur' },
  categoryId: { required: true, message: '请选择分类', trigger: 'change' },
  accountId: { required: true, message: '请选择账户', trigger: 'change' },
  date: { required: true, message: '请选择日期', trigger: 'change' },
};

const categoryOptions = computed(() => {
  const list = form.value.type === 'EXPENSE'
    ? categoryStore.expenseCategories
    : categoryStore.incomeCategories;
  return list.map((c) => ({ label: c.name, value: c.id }));
});

const accountOptions = computed(() =>
  accountStore.accounts.map((a) => ({ label: `${a.name} (${a.balance.toFixed(2)})`, value: a.id })),
);

const tagOptions = computed(() =>
  tags.value.map((t) => ({ label: t.name, value: t.id })),
);

// 切换类型时清空分类
watch(() => form.value.type, () => {
  form.value.categoryId = null;
});

async function handleSubmit() {
  if (!form.value.amount || !form.value.categoryId || !form.value.accountId) {
    message.warning('请填写完整信息');
    return;
  }

  submitting.value = true;
  try {
    await createTransaction({
      type: form.value.type,
      amount: form.value.amount,
      categoryId: form.value.categoryId,
      accountId: form.value.accountId,
      date: form.value.date,
      note: form.value.note || undefined,
      tagIds: form.value.tagIds.length > 0 ? form.value.tagIds : undefined,
    });
    message.success('记账成功');
    accountStore.reset();
    router.push('/');
  } catch (err: any) {
    message.error(err.message || '记账失败');
  } finally {
    submitting.value = false;
  }
}

onMounted(async () => {
  await Promise.all([
    categoryStore.loadCategories(),
    accountStore.loadAccounts(),
  ]);
  try {
    const res = await listTags();
    tags.value = res.data;
  } catch {}
});
</script>
