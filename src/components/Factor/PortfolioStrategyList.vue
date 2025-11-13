<script setup lang="ts">
import { computed } from 'vue'
import { Search, Refresh, Plus, Edit, Delete, View, Operation } from '@element-plus/icons-vue'
import type { FactorPortfolioStrategy } from '@/modules/factor/composables/useFactorPortfolioStrategy'

interface Props {
  strategies: FactorPortfolioStrategy[]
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
  (e: 'create'): void
  (e: 'view', strategy: FactorPortfolioStrategy): void
  (e: 'edit', strategy: FactorPortfolioStrategy): void
  (e: 'delete', strategy: FactorPortfolioStrategy): void
  (e: 'optimize', strategy: FactorPortfolioStrategy): void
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

function handleCreate() {
  emit('create')
}

function handleView(strategy: FactorPortfolioStrategy) {
  emit('view', strategy)
}

function handleEdit(strategy: FactorPortfolioStrategy) {
  emit('edit', strategy)
}

function handleDelete(strategy: FactorPortfolioStrategy) {
  emit('delete', strategy)
}

function handleOptimize(strategy: FactorPortfolioStrategy) {
  emit('optimize', strategy)
}

function handlePageChange(page: number) {
  emit('page-change', page)
}

function handleSizeChange(size: number) {
  emit('size-change', size)
}

// 获取状态类型
function getStatusType(status: string): 'success' | 'warning' | 'danger' | 'info' | 'primary' {
  switch (status) {
    case 'active':
      return 'success'
    case 'optimizing':
      return 'primary'
    case 'inactive':
      return 'info'
    case 'error':
      return 'danger'
    default:
      return 'info'
  }
}

// 获取状态文本
function getStatusText(status: string): string {
  switch (status) {
    case 'active':
      return '激活'
    case 'optimizing':
      return '优化中'
    case 'inactive':
      return '停用'
    case 'error':
      return '错误'
    default:
      return status
  }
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

// 格式化日期时间
function formatDateTime(dateStr: string | undefined): string {
  if (!dateStr) return '-'
  try {
    const date = new Date(dateStr)
    return date.toLocaleString('zh-CN')
  } catch {
    return dateStr
  }
}
</script>

<template>
  <div class="portfolio-strategy-list">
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
        <el-option label="激活" value="active" />
        <el-option label="优化中" value="optimizing" />
        <el-option label="停用" value="inactive" />
        <el-option label="错误" value="error" />
      </el-select>

      <el-input
        v-model="localKeyword"
        placeholder="搜索策略名称、描述或因子"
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
        :icon="Plus"
        @click="handleCreate"
      >
        新建策略
      </el-button>

      <el-button
        type="primary"
        :loading="loading"
        :icon="Refresh"
        @click="handleRefresh"
      >
        刷新
      </el-button>
    </div>

    <!-- 策略列表表格 -->
    <el-table
      :data="strategies"
      :loading="loading"
      stripe
      style="width: 100%"
      empty-text="暂无因子组合策略"
      class="strategies-table"
    >
      <el-table-column prop="name" label="策略名称" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="strategy-name">{{ row.name }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="factors" label="因子数量" width="120" align="center">
        <template #default="{ row }">
          <el-tag type="info" size="small">{{ row.factors.length }}</el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="total_weight" label="总权重" width="120" align="center" sortable>
        <template #default="{ row }">
          <span class="weight-text">{{ formatPercent(row.total_weight) }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="risk_metrics" label="风险指标" min-width="200">
        <template #default="{ row }">
          <div v-if="row.risk_metrics" class="risk-metrics">
            <div class="metric-item">
              <span class="metric-label">波动率:</span>
              <span class="metric-value">{{ formatPercent(row.risk_metrics.volatility) }}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">夏普比率:</span>
              <span class="metric-value">{{ formatValue(row.risk_metrics.sharpe_ratio) }}</span>
            </div>
          </div>
          <span v-else class="muted">-</span>
        </template>
      </el-table-column>

      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)" size="small" effect="dark">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="created_at" label="创建时间" width="180" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="time-text">{{ formatDateTime(row.created_at) }}</span>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="250" fixed="right">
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
              :icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              type="success"
              link
              size="small"
              :icon="Operation"
              @click="handleOptimize(row)"
            >
              优化
            </el-button>
            <el-button
              type="danger"
              link
              size="small"
              :icon="Delete"
              @click="handleDelete(row)"
            >
              删除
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
.portfolio-strategy-list {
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

.strategies-table {
  border-radius: 8px;
}

.strategy-name {
  font-weight: 600;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.weight-text {
  color: var(--el-text-color-primary);
  font-weight: 500;
  font-size: 14px;
}

.risk-metrics {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.metric-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.metric-label {
  color: var(--el-text-color-secondary);
}

.metric-value {
  color: var(--el-text-color-primary);
  font-weight: 500;
}

.time-text {
  color: var(--el-text-color-regular);
  font-size: 12px;
}

.muted {
  color: var(--el-text-color-placeholder);
  font-size: 13px;
}

.action-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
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

