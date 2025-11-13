<script setup lang="ts">
import { computed } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import type { IntervalOption, SymbolOption } from '@/modules/system/composables/useMicrostructureAnalysis'

interface Props {
  loading: boolean
  autoRefresh: boolean
  refreshInterval: number
  symbol: string
  symbolOptions: SymbolOption[]
  interval: IntervalOption
  intervalOptions: Array<{ label: string; value: IntervalOption }>
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'toggle-auto', value: boolean): void
  (e: 'update:refreshInterval', value: number): void
  (e: 'update:symbol', value: string): void
  (e: 'update:interval', value: IntervalOption): void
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

const localSymbol = computed({
  get: () => props.symbol,
  set: value => emit('update:symbol', value),
})

const localInterval = computed({
  get: () => props.interval,
  set: value => emit('update:interval', value),
})

function handleRefresh() {
  emit('refresh')
}
</script>

<template>
  <el-card shadow="never" class="micro-controls" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">分析控制</span>
        <el-button
          size="small"
          type="primary"
          :icon="Refresh"
          :loading="loading"
          @click="handleRefresh"
        >重新加载</el-button>
      </div>
    </template>

    <el-form label-position="top" class="controls-form">
      <el-form-item label="交易标的">
        <el-select v-model="localSymbol" filterable placeholder="选择标的" style="width: 100%">
          <el-option
            v-for="option in symbolOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="观察粒度">
        <el-radio-group v-model="localInterval" size="small" class="interval-group">
          <el-radio-button
            v-for="option in intervalOptions"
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
        description="可切换不同标的与时间粒度，观察流动性、冲击成本与订单流变化。"
      />
    </el-form>
  </el-card>
</template>

<style scoped>
.micro-controls {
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

.interval-group {
  width: 100%;
  display: flex;
  gap: 8px;
}

.interval-group :deep(.el-radio-button__inner) {
  flex: 1;
  text-align: center;
}

.value-display {
  margin-top: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>
