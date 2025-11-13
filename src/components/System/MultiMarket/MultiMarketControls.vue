<script setup lang="ts">
import { computed } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import type { MarketFilter, ViewMode } from '@/modules/system/composables/useMultiMarketAdapter'

interface Option<T> {
  label: string
  value: T
}

interface Props {
  loading: boolean
  autoRefresh: boolean
  refreshInterval: number
  marketFilter: MarketFilter
  filterOptions: Option<MarketFilter>[]
  viewMode: ViewMode
  viewOptions: Option<ViewMode>[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'toggle-auto', value: boolean): void
  (e: 'update:refreshInterval', value: number): void
  (e: 'update:filter', value: MarketFilter): void
  (e: 'update:viewMode', value: ViewMode): void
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

const localFilter = computed({
  get: () => props.marketFilter,
  set: value => emit('update:filter', value),
})

const localViewMode = computed({
  get: () => props.viewMode,
  set: value => emit('update:viewMode', value),
})

function handleRefresh() {
  emit('refresh')
}
</script>

<template>
  <el-card shadow="never" class="multi-market-controls" v-loading="loading">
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
      <el-form-item label="市场区域">
        <el-select v-model="localFilter" placeholder="选择区域" style="width: 100%">
          <el-option
            v-for="option in filterOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="视图模式">
        <el-radio-group v-model="localViewMode" size="small" class="view-mode-group">
          <el-radio-button
            v-for="option in viewOptions"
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
        description="可根据区域筛选市场接入情况，并切换卡片或表格视图查看详情。"
      />
    </el-form>
  </el-card>
</template>

<style scoped>
.multi-market-controls {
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

.view-mode-group {
  width: 100%;
  display: flex;
  gap: 8px;
}

.view-mode-group :deep(.el-radio-button__inner) {
  flex: 1;
  text-align: center;
}
</style>
