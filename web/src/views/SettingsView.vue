<template>
  <div class="settings">
    <n-card title="个人设置">
      <n-form label-placement="left" label-width="100">
        <n-form-item label="昵称">
          <n-input :value="authStore.user?.nickname" disabled />
        </n-form-item>
        <n-form-item label="手机号">
          <n-input :value="authStore.user?.phone" disabled />
        </n-form-item>
      </n-form>
    </n-card>

    <n-card title="修改密码" style="margin-top: 16px;">
      <n-form :model="passwordForm" label-placement="left" label-width="100">
        <n-form-item label="旧密码">
          <n-input v-model:value="passwordForm.oldPassword" type="password" show-password-on="click" placeholder="请输入旧密码" />
        </n-form-item>
        <n-form-item label="新密码">
          <n-input v-model:value="passwordForm.newPassword" type="password" show-password-on="click" placeholder="至少6位" />
        </n-form-item>
        <n-form-item>
          <n-button type="primary" :loading="changingPassword" @click="handleChangePassword">修改密码</n-button>
        </n-form-item>
      </n-form>
    </n-card>

    <n-card title="关于" style="margin-top: 16px;">
      <n-space vertical>
        <span>轻记 v0.1.0</span>
        <span style="color: #999;">简约记账，轻松生活</span>
      </n-space>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useMessage } from 'naive-ui';
import { useAuthStore } from '@/stores/auth';
import { changePassword } from '@/api/auth';

const message = useMessage();
const authStore = useAuthStore();
const changingPassword = ref(false);

const passwordForm = ref({ oldPassword: '', newPassword: '' });

async function handleChangePassword() {
  if (!passwordForm.value.oldPassword || !passwordForm.value.newPassword) {
    message.warning('请填写完整');
    return;
  }
  if (passwordForm.value.newPassword.length < 6) {
    message.warning('新密码至少6位');
    return;
  }

  changingPassword.value = true;
  try {
    await changePassword(passwordForm.value.oldPassword, passwordForm.value.newPassword);
    message.success('密码修改成功');
    passwordForm.value = { oldPassword: '', newPassword: '' };
  } catch (err: any) {
    message.error(err.message || '修改失败');
  } finally {
    changingPassword.value = false;
  }
}
</script>
