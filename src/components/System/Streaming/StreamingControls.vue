<script setup lang="ts">
import { computed } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import type { WindowOption } from '@/modules/streaming/composables/useStreamingService'

interface Option<T> {
  label: string
  value: T
}

interface Props {
  loading: boolean
  autoRefresh: boolean
  refreshInterval: number
  timeWindow: WindowOption
  windowOptions: Option<WindowOption>[]
  pipelineOptions: Option<string>[]
  selectedPipeline: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'toggle-auto', value: boolean): void
  (e: 'update:refreshInterval', value: number): void
  (e: 'update:timeWindow', value: WindowOption): void
  (e: 'update:pipeline', value: string): void
  (e: 'refresh'): void
}>()

const localAutoRefresh = computed({
  get: () => props.autoRefresh,
  set: value => emit('toggle-auto', value),
})

const localRefreshInterval = computed({
  get: () => props.refreshInterval,
  set: value => emit('update:refreshInterval', value),
})

const localWindow = computed({
  get: () => props.timeWindow,
  set: value => emit('update:timeWindow', value),
})

const localPipeline = computed({
  get: () => props.selectedPipeline,
  set: value => emit('update:pipeline', value),
})

function handleRefresh() {
  emit('refresh')
}
</script>

<template>
  <el-card shadow="never" class="streaming-controls" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">服务控制</span>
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
      <el-form-item label="观察窗口">
        <el-select v-model="localWindow" placeholder="选择时间窗口" style="width: 100%">
          <el-option
            v-for="option in windowOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="聚焦数据管道">
        <el-select v-model="localPipeline" placeholder="选择流式管道" clearable style="width: 100%">
          <el-option
            v-for="option in pipelineOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="自动刷新">
        <el-switch
          v-model="localAutoRefresh"
          active-text="开启"
          inactive-text="关闭"
        />
      </el-form-item>

      <el-form-item v-if="localAutoRefresh" label="刷新间隔 (秒)">
        <el-slider
          v-model="localRefreshInterval"
          :min="15"
          :max="300"
          :step="15"
        />
        <div class="value-display">{{ localRefreshInterval }} 秒</div>
      </el-form-item>

      <el-alert
        title="提示"
        type="info"
        :closable="false"
        description="实时流式服务支持窗口化指标刷新，可针对特定管道查看吞吐与延迟情况。"
      />
    </el-form>
  </el-card>
</template>

<style scoped>
.streaming-controls {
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
