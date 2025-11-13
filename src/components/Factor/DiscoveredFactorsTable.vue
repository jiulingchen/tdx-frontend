<script setup lang="ts">
import { computed } from 'vue'
import { Search, Refresh, View, Star } from '@element-plus/icons-vue'
import type { DiscoveredFactor } from '@/modules/factor/composables/useMlFactorDiscovery'

interface Props {
  factors: DiscoveredFactor[]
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
  (e: 'view', factor: DiscoveredFactor): void
  (e: 'save', factor: DiscoveredFactor): void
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

function handleView(factor: DiscoveredFactor) {
  emit('view', factor)
}

function handleSave(factor: DiscoveredFactor) {
  emit('save', factor)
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
    case 'completed':
      return 'success'
    case 'discovering':
      return 'warning'
    case 'failed':
      return 'danger'
    default:
      return 'info'
  }
}

// 获取状态文本
function getStatusText(status: string): string {
  switch (status) {
    case 'completed':
      return '已完成'
    case 'discovering':
      return '发现中'
    case 'failed':
      return '失败'
    default:
      return status
  }
}
</script>

<template>
  <div class="discovered-factors-table">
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
        <el-option label="已完成" value="completed" />
        <el-option label="发现中" value="discovering" />
        <el-option label="失败" value="failed" />
      </el-select>

      <el-input
        v-model="localKeyword"
        placeholder="搜索因子名称、描述或模型类型"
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

    <!-- 因子列表表格 -->
    <el-table
      :data="factors"
      :loading="loading"
      stripe
      style="width: 100%"
      empty-text="暂无发现的因子"
      class="factors-table"
    >
      <el-table-column prop="name" label="因子名称" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="factor-name">{{ row.name }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="description" label="描述" min-width="250" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="factor-desc">{{ row.description }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="model_type" label="模型类型" width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <el-tag size="small" effect="plain">{{ row.model_type }}</el-tag>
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

      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)" size="small" effect="dark">
            {{ getStatusText(row.status) }}
          </el-tag>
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
              v-if="row.status === 'completed'"
              type="success"
              link
              size="small"
              :icon="Star"
              @click="handleSave(row)"
            >
              保存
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
.discovered-factors-table {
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

.factors-table {
  border-radius: 8px;
}

.factor-name {
  font-weight: 600;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.factor-desc {
  color: var(--el-text-color-regular);
  font-size: 13px;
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


