<script setup lang="ts">
import { computed } from 'vue'
import { Search, Refresh, View, Download } from '@element-plus/icons-vue'
import type { SelectionResult } from '@/modules/factor/composables/useFactorSelection'

interface Props {
  results: SelectionResult[]
  loading: boolean
  keyword: string
  methodFilter: string
  page: number
  pageSize: number
  total: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:keyword', val: string): void
  (e: 'update:methodFilter', val: string): void
  (e: 'search'): void
  (e: 'refresh'): void
  (e: 'view', result: SelectionResult): void
  (e: 'export', result: SelectionResult): void
  (e: 'page-change', page: number): void
  (e: 'size-change', size: number): void
}>()

const localKeyword = computed({
  get: () => props.keyword,
  set: (v: string) => emit('update:keyword', v)
})

const localMethodFilter = computed({
  get: () => props.methodFilter,
  set: (v: string) => emit('update:methodFilter', v)
})

function handleSearch() {
  emit('search')
}

function handleRefresh() {
  emit('refresh')
}

function handleView(result: SelectionResult) {
  emit('view', result)
}

function handleExport(result: SelectionResult) {
  emit('export', result)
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

// 获取方法文本
function getMethodText(method: string): string {
  const methodMap: Record<string, string> = {
    'greedy': '贪心选择',
    'optimal_subset': '最优子集',
    'redundancy_removal': '去冗余',
    'multi_objective': '多目标优化'
  }
  return methodMap[method] || method
}
</script>

<template>
  <div class="selection-results-table">
    <!-- 工具栏 -->
    <div class="toolbar">
      <el-select
        v-model="localMethodFilter"
        placeholder="选择方法"
        clearable
        class="method-select"
        @change="handleSearch"
      >
        <el-option label="全部" value="" />
        <el-option label="贪心选择" value="greedy" />
        <el-option label="最优子集" value="optimal_subset" />
        <el-option label="去冗余" value="redundancy_removal" />
        <el-option label="多目标优化" value="multi_objective" />
      </el-select>

      <el-input
        v-model="localKeyword"
        placeholder="搜索结果名称或因子名称"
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

    <!-- 结果列表表格 -->
    <el-table
      :data="results"
      :loading="loading"
      stripe
      style="width: 100%"
      empty-text="暂无选择结果"
      class="results-table"
    >
      <el-table-column prop="name" label="结果名称" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="result-name">{{ row.name }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="selection_method" label="选择方法" width="150" align="center">
        <template #default="{ row }">
          <el-tag size="small" effect="plain">{{ getMethodText(row.selection_method) }}</el-tag>
        </template>
      </el-table-column>

      <el-table-column label="选择统计" width="200">
        <template #default="{ row }">
          <div class="selection-stats">
            <div class="stat-item">
              <span class="stat-label">候选:</span>
              <span class="stat-value">{{ row.metrics.total_factors }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">选中:</span>
              <el-tag type="success" size="small">{{ row.metrics.selected_count }}</el-tag>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="性能指标" width="300">
        <template #default="{ row }">
          <div class="performance-metrics">
            <div class="metric-item">
              <span class="metric-label">平均IC:</span>
              <span class="metric-value">{{ formatValue(row.metrics.average_ic) }}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">平均IR:</span>
              <el-tag :type="row.metrics.average_ir > 0 ? 'success' : 'info'" size="small">
                {{ formatValue(row.metrics.average_ir) }}
              </el-tag>
            </div>
            <div class="metric-item">
              <span class="metric-label">组合夏普:</span>
              <el-tag :type="row.metrics.portfolio_sharpe > 1 ? 'success' : 'warning'" size="small">
                {{ formatValue(row.metrics.portfolio_sharpe) }}
              </el-tag>
            </div>
            <div class="metric-item">
              <span class="metric-label">组合收益:</span>
              <el-tag :type="row.metrics.portfolio_return > 0 ? 'success' : 'danger'" size="small">
                {{ formatPercent(row.metrics.portfolio_return) }}
              </el-tag>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column prop="created_at" label="创建时间" width="180" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="time-text">{{ new Date(row.created_at).toLocaleString('zh-CN') }}</span>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="180" fixed="right">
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
              type="success"
              link
              size="small"
              :icon="Download"
              @click="handleExport(row)"
            >
              导出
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
.selection-results-table {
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

.method-select {
  width: 150px;
}

.search-input {
  flex: 1;
  min-width: 300px;
  max-width: 400px;
}

.results-table {
  border-radius: 8px;
}

.result-name {
  font-weight: 600;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.selection-stats {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}

.stat-label {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.stat-value {
  color: var(--el-text-color-primary);
  font-weight: 500;
  font-size: 12px;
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
  min-width: 70px;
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

  .method-select,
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


