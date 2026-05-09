import { defineStore } from 'pinia';
import { ref } from 'vue';
import { listCategories } from '@/api/category';
import type { Category } from '@/types';

export const useCategoryStore = defineStore('category', () => {
  const expenseCategories = ref<Category[]>([]);
  const incomeCategories = ref<Category[]>([]);
  const loaded = ref(false);

  async function loadCategories() {
    if (loaded.value) return;
    const [expRes, incRes] = await Promise.all([
      listCategories('EXPENSE'),
      listCategories('INCOME'),
    ]);
    expenseCategories.value = expRes.data;
    incomeCategories.value = incRes.data;
    loaded.value = true;
  }

  function getCategoryById(id: string): Category | undefined {
    return [...expenseCategories.value, ...incomeCategories.value].find((c) => c.id === id);
  }

  function reset() {
    loaded.value = false;
    expenseCategories.value = [];
    incomeCategories.value = [];
  }

  return { expenseCategories, incomeCategories, loaded, loadCategories, getCategoryById, reset };
});
