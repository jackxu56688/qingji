import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { login as loginApi, register as registerApi } from '@/api/auth';
import type { LoginParams, RegisterParams, UserInfo } from '@/types';

const TOKEN_KEY = 'qingji_token';
const REFRESH_TOKEN_KEY = 'qingji_refresh_token';
const USER_KEY = 'qingji_user';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY) || '');
  const refreshTokenStr = ref(localStorage.getItem(REFRESH_TOKEN_KEY) || '');
  const user = ref<UserInfo | null>(null);

  // 恢复用户信息
  try {
    const saved = localStorage.getItem(USER_KEY);
    if (saved) user.value = JSON.parse(saved);
  } catch {}

  const isLoggedIn = computed(() => !!token.value);

  async function login(params: LoginParams) {
    const res = await loginApi(params);
    token.value = res.data.token;
    refreshTokenStr.value = res.data.refreshToken;
    user.value = res.data.user;
    localStorage.setItem(TOKEN_KEY, res.data.token);
    localStorage.setItem(REFRESH_TOKEN_KEY, res.data.refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
  }

  async function register(params: RegisterParams) {
    const res = await registerApi(params);
    token.value = res.data.token;
    refreshTokenStr.value = res.data.refreshToken;
    user.value = res.data.user;
    localStorage.setItem(TOKEN_KEY, res.data.token);
    localStorage.setItem(REFRESH_TOKEN_KEY, res.data.refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
  }

  function logout() {
    token.value = '';
    refreshTokenStr.value = '';
    user.value = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  return { token, refreshTokenStr, user, isLoggedIn, login, register, logout };
});
