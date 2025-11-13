<script setup lang="ts">
import { computed } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import type { SeverityFilter, TimeRange } from '@/modules/system/composables/useErrorMonitoring'

interface Option<T> {
  label: string
  value: T
}

interface Props {
  loading: boolean
  autoRefresh: boolean
  refreshInterval: number
  severity: SeverityFilter
  severityOptions: Option<SeverityFilter>[]
  range: TimeRange
  rangeOptions: Option<TimeRange>[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'toggle-auto', value: boolean): void
  (e: 'update:refreshInterval', value: number): void
  (e: 'update:severity', value: SeverityFilter): void
  (e: 'update:range', value: TimeRange): void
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

const localSeverity = computed({
  get: () => props.severity,
  set: value => emit('update:severity', value),
})

const localRange = computed({
  get: () => props.range,
  set: value => emit('update:range', value),
})

function handleRefresh() {
  emit('refresh')
}
</script>

<template>
  <el-card shadow="never" class="error-controls" v-loading="loading">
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
      <el-form-item label="错误等级">
        <el-select v-model="localSeverity" placeholder="选择错误等级" style="width: 100%">
          <el-option
            v-for="option in severityOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="时间范围">
        <el-radio-group v-model="localRange" size="small" class="range-group">
          <el-radio-button
            v-for="option in rangeOptions"
            :key="option.value"
            :label="option.value"
          >{{ option.label }}</el-radio-button>
        </el-radio-group>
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
          :min="30"
          :max="300"
          :step="15"
        />
        <div class="value-display">{{ localRefreshInterval }} 秒</div>
      </el-form-item>

      <el-alert
        title="提示"
        type="info"
        :closable="false"
        description="可按错误等级查看统计，并控制自动刷新频率，适配异常巡检场景。"
      />
    </el-form>
  </el-card>
</template>

<style scoped>
.error-controls {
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

.range-group {
  width: 100%;
  display: flex;
  gap: 8px;
}

.range-group :deep(.el-radio-button__inner) {
  flex: 1;
  text-align: center;
}
</style>
