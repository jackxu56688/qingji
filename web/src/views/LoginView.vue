<template>
  <div class="login-container">
    <n-card class="login-card" title="轻记" style="max-width: 400px;">
      <n-tabs v-model:value="activeTab" type="segment" animated>
        <n-tab-pane name="login" tab="登录">
          <n-form ref="loginFormRef" :model="loginForm" :rules="loginRules" label-placement="left" style="margin-top: 20px;">
            <n-form-item label="手机号" path="phone">
              <n-input v-model:value="loginForm.phone" placeholder="请输入手机号" maxlength="11" />
            </n-form-item>
            <n-form-item label="密码" path="password">
              <n-input v-model:value="loginForm.password" type="password" placeholder="请输入密码" show-password-on="click" />
            </n-form-item>
            <n-button type="primary" block :loading="loading" @click="handleLogin">登录</n-button>
          </n-form>
        </n-tab-pane>
        <n-tab-pane name="register" tab="注册">
          <n-form ref="registerFormRef" :model="registerForm" :rules="registerRules" label-placement="left" style="margin-top: 20px;">
            <n-form-item label="手机号" path="phone">
              <n-input v-model:value="registerForm.phone" placeholder="请输入手机号" maxlength="11" />
            </n-form-item>
            <n-form-item label="密码" path="password">
              <n-input v-model:value="registerForm.password" type="password" placeholder="至少6位" show-password-on="click" />
            </n-form-item>
            <n-form-item label="昵称" path="nickname">
              <n-input v-model:value="registerForm.nickname" placeholder="选填" maxlength="50" />
            </n-form-item>
            <n-button type="primary" block :loading="loading" @click="handleRegister">注册</n-button>
          </n-form>
        </n-tab-pane>
      </n-tabs>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useMessage } from 'naive-ui';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const message = useMessage();
const authStore = useAuthStore();
const activeTab = ref('login');
const loading = ref(false);

const loginForm = ref({ phone: '', password: '' });
const registerForm = ref({ phone: '', password: '', nickname: '' });

const loginRules = {
  phone: { required: true, message: '请输入手机号', trigger: 'blur' },
  password: { required: true, message: '请输入密码', trigger: 'blur' },
};

const registerRules = {
  phone: { required: true, message: '请输入手机号', trigger: 'blur' },
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少6位', trigger: 'blur' },
  ],
};

async function handleLogin() {
  loading.value = true;
  try {
    await authStore.login(loginForm.value);
    message.success('登录成功');
    router.push('/');
  } catch (err: any) {
    message.error(err.message || '登录失败');
  } finally {
    loading.value = false;
  }
}

async function handleRegister() {
  loading.value = true;
  try {
    await authStore.register(registerForm.value);
    message.success('注册成功');
    router.push('/');
  } catch (err: any) {
    message.error(err.message || '注册失败');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
.login-card {
  border-radius: 12px;
}
</style>
