<template>
  <div class="system-config">
    <el-form :model="form" label-width="140px" class="config-form">
      <el-form-item label="系统名称">
        <el-input v-model="form.systemName" placeholder="请输入系统名称" />
      </el-form-item>
      <el-form-item label="默认语言">
        <el-select v-model="form.defaultLocale" class="w-300">
          <el-option label="简体中文" value="zh-CN" />
          <el-option label="English" value="en-US" />
        </el-select>
      </el-form-item>
      <el-form-item label="会话过期（分钟）">
        <el-input-number v-model="form.sessionExpireMinutes" :min="5" :max="1440" />
      </el-form-item>
      <el-form-item label="强制 HTTPS">
        <el-switch v-model="form.forceHttps" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="saving" @click="save">保存配置</el-button>
        <el-button :loading="loading" @click="load">重载</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { systemConfigApi } from '@/modules/system/configApi'
import type { SystemConfig } from '@/modules/system/types'

const loading = ref(false)
const saving = ref(false)
const form = reactive<SystemConfig>({
  systemName: '',
  defaultLocale: 'zh-CN',
  sessionExpireMinutes: 60,
  forceHttps: true
})

async function load() {
  loading.value = true
  try {
    const res = await systemConfigApi.get()
    Object.assign(form, res)
  } finally {
    loading.value = false
  }
}

async function save() {
  saving.value = true
  try {
    await systemConfigApi.update(form)
    ElMessage.success('保存成功')
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.config-form {
  max-width: 720px;
  padding: 12px;
}
.w-300 { width: 300px; }
</style>








