import { defineStore } from 'pinia';
import { ref } from 'vue';
import { listAccounts } from '@/api/account';
import type { Account } from '@/types';

export const useAccountStore = defineStore('account', () => {
  const accounts = ref<Account[]>([]);
  const loaded = ref(false);

  async function loadAccounts() {
    if (loaded.value) return;
    const res = await listAccounts();
    accounts.value = res.data;
    loaded.value = true;
  }

  function getAccountById(id: string): Account | undefined {
    return accounts.value.find((a) => a.id === id);
  }

  function reset() {
    loaded.value = false;
    accounts.value = [];
  }

  return { accounts, loaded, loadAccounts, getAccountById, reset };
});
