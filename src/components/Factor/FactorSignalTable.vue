<script setup lang="ts">
import { computed } from 'vue'
import { Search, Refresh, View, Download } from '@element-plus/icons-vue'
import type { FactorSignal } from '@/modules/factor/composables/useFactorSignal'

interface Props {
  signals: FactorSignal[]
  loading: boolean
  keyword: string
  factorFilter: string
  statusFilter: string
  page: number
  pageSize: number
  total: number
  factors: Array<{ name: string }>
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:keyword', val: string): void
  (e: 'update:factorFilter', val: string): void
  (e: 'update:statusFilter', val: string): void
  (e: 'search'): void
  (e: 'refresh'): void
  (e: 'view', signal: FactorSignal): void
  (e: 'export', signal: FactorSignal): void
  (e: 'page-change', page: number): void
  (e: 'size-change', size: number): void
}>()

const localKeyword = computed({
  get: () => props.keyword,
  set: (v: string) => emit('update:keyword', v)
})

const localFactorFilter = computed({
  get: () => props.factorFilter,
  set: (v: string) => emit('update:factorFilter', v)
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

function handleView(signal: FactorSignal) {
  emit('view', signal)
}

function handleExport(signal: FactorSignal) {
  emit('export', signal)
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
    case 'pending':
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
      return '激活'
    case 'pending':
      return '待处理'
    case 'inactive':
      return '停用'
    default:
      return status
  }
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
  <div class="factor-signal-table">
    <!-- 工具栏 -->
    <div class="toolbar">
      <el-select
        v-model="localFactorFilter"
        placeholder="选择因子"
        clearable
        class="factor-select"
        @change="handleSearch"
      >
        <el-option
          v-for="factor in factors"
          :key="factor.name"
          :label="factor.name"
          :value="factor.name"
        />
      </el-select>

      <el-select
        v-model="localStatusFilter"
        placeholder="选择状态"
        clearable
        class="status-select"
        @change="handleSearch"
      >
        <el-option label="全部" value="" />
        <el-option label="激活" value="active" />
        <el-option label="待处理" value="pending" />
        <el-option label="停用" value="inactive" />
      </el-select>

      <el-input
        v-model="localKeyword"
        placeholder="搜索信号名称或因子名称"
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

    <!-- 信号列表表格 -->
    <el-table
      :data="signals"
      :loading="loading"
      stripe
      style="width: 100%"
      empty-text="暂无因子信号"
      class="signals-table"
    >
      <el-table-column prop="signal_name" label="信号名称" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="signal-name">{{ row.signal_name }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="factor_name" label="因子名称" width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="factor-name">{{ row.factor_name }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="signal_value" label="信号值" width="150" align="center" sortable>
        <template #default="{ row }">
          <span class="signal-value">{{ formatValue(row.signal_value) }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="normalized_value" label="标准化值" width="150" align="center" sortable>
        <template #default="{ row }">
          <el-tag :type="Math.abs(row.normalized_value) > 1 ? 'warning' : 'info'" size="small">
            {{ formatValue(row.normalized_value) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="confidence" label="置信度" width="120" align="center" sortable>
        <template #default="{ row }">
          <el-tag :type="row.confidence > 0.7 ? 'success' : row.confidence > 0.5 ? 'warning' : 'info'" size="small" effect="dark">
            {{ formatPercent(row.confidence) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="denoised" label="去噪" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.denoised ? 'success' : 'info'" size="small" effect="plain">
            {{ row.denoised ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="latency_ms" label="延迟(ms)" width="120" align="center" sortable>
        <template #default="{ row }">
          <span v-if="row.latency_ms !== undefined" class="latency-text">{{ row.latency_ms }}</span>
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

      <el-table-column prop="timestamp" label="生成时间" width="180" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="time-text">{{ formatDateTime(row.timestamp) }}</span>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="150" fixed="right">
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
.factor-signal-table {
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

.factor-select,
.status-select {
  width: 150px;
}

.search-input {
  flex: 1;
  min-width: 300px;
  max-width: 400px;
}

.signals-table {
  border-radius: 8px;
}

.signal-name {
  font-weight: 600;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.factor-name {
  color: var(--el-text-color-primary);
  font-size: 13px;
}

.signal-value {
  color: var(--el-text-color-primary);
  font-weight: 500;
  font-size: 14px;
}

.latency-text {
  color: var(--el-text-color-regular);
  font-size: 13px;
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

  .factor-select,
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


