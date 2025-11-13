<script setup lang="ts">
import { computed } from 'vue'
import { Refresh } from '@element-plus/icons-vue'

interface Props {
  loading: boolean
  autoRefresh: boolean
  refreshInterval: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'toggle-auto', val: boolean): void
  (e: 'update:refreshInterval', val: number): void
  (e: 'refresh'): void
}>()

const localAutoRefresh = computed({
  get: () => props.autoRefresh,
  set: (val: boolean) => emit('toggle-auto', val)
})

const localRefreshInterval = computed({
  get: () => props.refreshInterval,
  set: (val: number) => emit('update:refreshInterval', val)
})

function handleRefresh() {
  emit('refresh')
}
</script>

<template>
  <el-card shadow="never" class="gpu-controls" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">监控控制</span>
        <el-button
          size="small"
          type="primary"
          :icon="Refresh"
          :loading="loading"
          @click="handleRefresh"
        >立即刷新</el-button>
      </div>
    </template>

    <el-form label-position="top" class="controls-form">
      <el-form-item label="自动刷新">
        <el-switch
          v-model="localAutoRefresh"
          active-text="开启自动刷新"
          inactive-text="手动刷新"
        />
      </el-form-item>

      <el-form-item label="刷新间隔 (秒)" v-if="localAutoRefresh">
        <el-slider
          v-model="localRefreshInterval"
          :min="15"
          :max="300"
          :step="15"
          :show-tooltip="true"
        />
        <div class="value-display">{{ localRefreshInterval }} 秒</div>
      </el-form-item>

      <el-alert
        title="提示"
        type="info"
        :closable="false"
        description="GPU 监控支持自动刷新，请根据集群负载与网络情况合理设置刷新频率。"
      />
    </el-form>
  </el-card>
</template>

<style scoped>
.gpu-controls {
  border-radius: 12px;
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.controls-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.value-display {
  margin-top: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>
