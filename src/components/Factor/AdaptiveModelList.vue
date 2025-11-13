<script setup lang="ts">
import { computed } from 'vue'
import { Search, Refresh, View, Setting, RefreshRight } from '@element-plus/icons-vue'
import type { AdaptiveModel } from '@/modules/factor/composables/useAdaptiveModel'

interface Props {
  models: AdaptiveModel[]
  loading: boolean
  keyword: string
  statusFilter: string
  page: number
  pageSize: number
  total: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:keyword', val: string): void
  (e: 'update:statusFilter', val: string): void
  (e: 'search'): void
  (e: 'refresh'): void
  (e: 'view', model: AdaptiveModel): void
  (e: 'update', model: AdaptiveModel): void
  (e: 'trigger-update', model: AdaptiveModel): void
  (e: 'page-change', page: number): void
  (e: 'size-change', size: number): void
}>()

const localKeyword = computed({
  get: () => props.keyword,
  set: (v: string) => emit('update:keyword', v)
})

const localStatusFilter = computed({
  get: () => props.statusFilter,
  set: (v: string) => emit('update:statusFilter', v)
})

function handleSearch() {
  emit('search')
}

function handleRefresh() {
  emit('refresh')
}

function handleView(model: AdaptiveModel) {
  emit('view', model)
}

function handleUpdate(model: AdaptiveModel) {
  emit('update', model)
}

function handleTriggerUpdate(model: AdaptiveModel) {
  emit('trigger-update', model)
}

function handlePageChange(page: number) {
  emit('page-change', page)
}

function handleSizeChange(size: number) {
  emit('size-change', size)
}

// 格式化数值
function formatValue(value: number | undefined): string {
  if (value === undefined || value === null) return '-'
  return value.toFixed(4)
}

// 格式化百分比
function formatPercent(value: number | undefined): string {
  if (value === undefined || value === null) return '-'
  return (value * 100).toFixed(2) + '%'
}

// 获取状态类型
function getStatusType(status: string): 'success' | 'warning' | 'danger' | 'info' {
  switch (status) {
    case 'active':
      return 'success'
    case 'training':
      return 'warning'
    case 'inactive':
      return 'info'
    default:
      return 'info'
  }
}

// 获取状态文本
function getStatusText(status: string): string {
  switch (status) {
    case 'active':
      return '运行中'
    case 'training':
      return '训练中'
    case 'inactive':
      return '已停用'
    default:
      return status
  }
}

// 获取市场状态类型
function getMarketStateType(state: string): 'success' | 'warning' | 'danger' | 'info' {
  switch (state) {
    case 'bull':
      return 'success'
    case 'bear':
      return 'danger'
    case 'volatile':
      return 'warning'
    case 'stable':
      return 'info'
    default:
      return 'info'
  }
}

// 获取市场状态文本
function getMarketStateText(state: string): string {
  const stateMap: Record<string, string> = {
    'bull': '牛市',
    'bear': '熊市',
    'volatile': '波动',
    'stable': '稳定'
  }
  return stateMap[state] || state
}
</script>

<template>
  <div class="adaptive-model-list">
    <!-- 工具栏 -->
    <div class="toolbar">
      <el-select
        v-model="localStatusFilter"
        placeholder="选择状态"
        clearable
        class="status-select"
        @change="handleSearch"
      >
        <el-option label="全部" value="" />
        <el-option label="运行中" value="active" />
        <el-option label="训练中" value="training" />
        <el-option label="已停用" value="inactive" />
      </el-select>

      <el-input
        v-model="localKeyword"
        placeholder="搜索模型名称或因子名称"
        clearable
        class="search-input"
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>

      <el-button
        type="primary"
        :loading="loading"
        :icon="Refresh"
        @click="handleRefresh"
      >
        刷新
      </el-button>
    </div>

    <!-- 模型列表表格 -->
    <el-table
      :data="models"
      :loading="loading"
      stripe
      style="width: 100%"
      empty-text="暂无自适应模型"
      class="models-table"
    >
      <el-table-column prop="name" label="模型名称" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="model-name">{{ row.name }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="status" label="状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)" size="small" effect="dark">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="市场状态" width="150" align="center">
        <template #default="{ row }">
          <el-tag :type="getMarketStateType(row.market_state.state)" size="small" effect="dark">
            {{ getMarketStateText(row.market_state.state) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="因子数量" width="120" align="center">
        <template #default="{ row }">
          <span class="factor-count">{{ row.factors?.length || 0 }}</span>
        </template>
      </el-table-column>

      <el-table-column label="性能指标" width="300">
        <template #default="{ row }">
          <div class="performance-metrics">
            <div class="metric-item">
              <span class="metric-label">IC均值:</span>
              <span class="metric-value">{{ formatValue(row.performance.ic_mean) }}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">IC IR:</span>
              <el-tag :type="row.performance.ic_ir > 0 ? 'success' : 'info'" size="small">
                {{ formatValue(row.performance.ic_ir) }}
              </el-tag>
            </div>
            <div class="metric-item">
              <span class="metric-label">夏普:</span>
              <el-tag :type="row.performance.sharpe_ratio > 1 ? 'success' : 'warning'" size="small">
                {{ formatValue(row.performance.sharpe_ratio) }}
              </el-tag>
            </div>
            <div class="metric-item">
              <span class="metric-label">收益:</span>
              <el-tag :type="row.performance.return > 0 ? 'success' : 'danger'" size="small">
                {{ formatPercent(row.performance.return) }}
              </el-tag>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column prop="update_frequency" label="更新频率" width="120" align="center">
        <template #default="{ row }">
          <el-tag size="small" effect="plain">
            {{ row.update_frequency === 'daily' ? '每日' : row.update_frequency === 'weekly' ? '每周' : '每月' }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="last_update" label="最后更新" width="180" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="time-text">{{ new Date(row.last_update).toLocaleString('zh-CN') }}</span>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <div class="action-buttons">
            <el-button
              type="primary"
              link
              size="small"
              :icon="View"
              @click="handleView(row)"
            >
              查看
            </el-button>
            <el-button
              type="warning"
              link
              size="small"
              :icon="Setting"
              @click="handleUpdate(row)"
            >
              配置
            </el-button>
            <el-button
              v-if="row.status === 'active'"
              type="success"
              link
              size="small"
              :icon="RefreshRight"
              @click="handleTriggerUpdate(row)"
            >
              更新
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div v-if="total > 0" class="pagination">
      <el-pagination
        :current-page="page"
        :page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<style scoped>
.adaptive-model-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.toolbar {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.status-select {
  width: 150px;
}

.search-input {
  flex: 1;
  min-width: 300px;
  max-width: 400px;
}

.models-table {
  border-radius: 8px;
}

.model-name {
  font-weight: 600;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.factor-count {
  color: var(--el-text-color-primary);
  font-weight: 500;
}

.performance-metrics {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.metric-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}

.metric-label {
  color: var(--el-text-color-secondary);
  font-size: 12px;
  min-width: 60px;
}

.metric-value {
  color: var(--el-text-color-primary);
  font-weight: 500;
  font-size: 12px;
}

.time-text {
  color: var(--el-text-color-regular);
  font-size: 12px;
}

.action-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .status-select,
  .search-input {
    width: 100%;
    max-width: 100%;
  }

  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }

  .pagination {
    justify-content: center;
  }
}
</style>


