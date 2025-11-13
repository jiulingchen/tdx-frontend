<script setup lang="ts">
import { computed } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import type { HorizonOption, FactorOption } from '@/modules/system/composables/useFactorForecast'

interface Props {
  loading: boolean
  autoRefresh: boolean
  refreshInterval: number
  factor: string
  factorOptions: FactorOption[]
  horizon: HorizonOption
  horizonOptions: Array<{ label: string; value: HorizonOption }>
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'toggle-auto', value: boolean): void
  (e: 'update:refreshInterval', value: number): void
  (e: 'update:factor', value: string): void
  (e: 'update:horizon', value: HorizonOption): void
  (e: 'retrain'): void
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

const localFactor = computed({
  get: () => props.factor,
  set: value => emit('update:factor', value),
})

const localHorizon = computed({
  get: () => props.horizon,
  set: value => emit('update:horizon', value),
})

function handleRefresh() {
  emit('refresh')
}

function handleRetrain() {
  emit('retrain')
}
</script>

<template>
  <el-card shadow="never" class="forecast-controls" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">预测控制</span>
        <div class="header-actions">
          <el-button size="small" type="primary" :icon="Refresh" :loading="loading" @click="handleRefresh">刷新结果</el-button>
          <el-button size="small" @click="handleRetrain">触发训练</el-button>
        </div>
      </div>
    </template>

    <el-form label-position="top" class="controls-form">
      <el-form-item label="选择因子">
        <el-select v-model="localFactor" filterable placeholder="选择目标因子" style="width: 100%">
          <el-option
            v-for="option in factorOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="预测区间">
        <el-radio-group v-model="localHorizon" size="small" class="horizon-group">
          <el-radio-button
            v-for="option in horizonOptions"
            :key="option.value"
            :label="option.value"
          >{{ option.label }}</el-radio-button>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="自动刷新">
        <el-switch v-model="localAutoRefresh" active-text="开启" inactive-text="关闭" />
      </el-form-item>

      <el-form-item v-if="localAutoRefresh" label="刷新间隔 (秒)">
        <el-slider v-model="localRefreshInterval" :min="45" :max="600" :step="15" />
        <div class="value-display">{{ localRefreshInterval }} 秒</div>
      </el-form-item>

      <el-alert
        title="提示"
        type="info"
        :closable="false"
        description="可切换不同因子与预测区间，快速获取模型预测及置信区间。"
      />
    </el-form>
  </el-card>
</template>

<style scoped>
.forecast-controls {
  border-radius: 12px;
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.header-actions {
  display: flex;
  gap: 8px;
}

.controls-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.horizon-group {
  width: 100%;
  display: flex;
  gap: 8px;
}

.horizon-group :deep(.el-radio-button__inner) {
  flex: 1;
  text-align: center;
}

.value-display {
  margin-top: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>
