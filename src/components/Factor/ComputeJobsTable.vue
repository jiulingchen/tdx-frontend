<script setup lang="ts">
import { computed } from 'vue'
import { Search, Refresh, View, Close } from '@element-plus/icons-vue'
import type { ComputeJob } from '@/modules/factor/composables/usePerformanceMonitor'

interface Props {
  jobs: ComputeJob[]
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
  (e: 'view', job: ComputeJob): void
  (e: 'cancel', job: ComputeJob): void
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

function handleView(job: ComputeJob) {
  emit('view', job)
}

function handleCancel(job: ComputeJob) {
  emit('cancel', job)
}

function handlePageChange(page: number) {
  emit('page-change', page)
}

function handleSizeChange(size: number) {
  emit('size-change', size)
}

// 获取状态类型
function getStatusType(status: string): 'success' | 'warning' | 'danger' | 'info' {
  switch (status) {
    case 'completed':
      return 'success'
    case 'running':
      return 'primary'
    case 'queued':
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
    case 'running':
      return '运行中'
    case 'queued':
      return '队列中'
    case 'failed':
      return '失败'
    default:
      return status
  }
}

// 格式化时长
function formatDuration(seconds: number | undefined): string {
  if (seconds === undefined || seconds === null) return '-'
  if (seconds < 60) return seconds.toFixed(1) + '秒'
  if (seconds < 3600) return (seconds / 60).toFixed(1) + '分钟'
  return (seconds / 3600).toFixed(2) + '小时'
}

// 格式化百分比
function formatPercent(value: number | undefined): string {
  if (value === undefined || value === null) return '-'
  return (value * 100).toFixed(1) + '%'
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
  <div class="compute-jobs-table">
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
        <el-option label="运行中" value="running" />
        <el-option label="队列中" value="queued" />
        <el-option label="已完成" value="completed" />
        <el-option label="失败" value="failed" />
      </el-select>

      <el-input
        v-model="localKeyword"
        placeholder="搜索任务名称、因子名称或任务ID"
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

    <!-- 任务列表表格 -->
    <el-table
      :data="jobs"
      :loading="loading"
      stripe
      style="width: 100%"
      empty-text="暂无计算任务"
      class="jobs-table"
    >
      <el-table-column prop="id" label="任务ID" width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="job-id">{{ row.id }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="name" label="任务名称" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="job-name">{{ row.name }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="status" label="状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)" size="small" effect="dark">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="factor_name" label="因子名称" width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <span v-if="row.factor_name" class="factor-name">{{ row.factor_name }}</span>
          <span v-else class="muted">-</span>
        </template>
      </el-table-column>

      <el-table-column prop="job_type" label="任务类型" width="120" show-overflow-tooltip>
        <template #default="{ row }">
          <span v-if="row.job_type" class="job-type">{{ row.job_type }}</span>
          <span v-else class="muted">-</span>
        </template>
      </el-table-column>

      <el-table-column prop="start_time" label="开始时间" width="180" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="time-text">{{ formatDateTime(row.start_time) }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="duration" label="执行时长" width="120" align="center">
        <template #default="{ row }">
          <span class="duration-text">{{ formatDuration(row.duration) }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="progress" label="进度" width="120" align="center">
        <template #default="{ row }">
          <el-progress
            v-if="row.progress !== undefined"
            :percentage="row.progress"
            :status="row.status === 'failed' ? 'exception' : undefined"
            :stroke-width="6"
          />
          <span v-else class="muted">-</span>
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
              v-if="row.status === 'running' || row.status === 'queued'"
              type="danger"
              link
              size="small"
              :icon="Close"
              @click="handleCancel(row)"
            >
              取消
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
.compute-jobs-table {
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

.jobs-table {
  border-radius: 8px;
}

.job-id {
  font-family: monospace;
  font-size: 12px;
  color: var(--el-text-color-regular);
}

.job-name {
  font-weight: 500;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.factor-name {
  color: var(--el-text-color-primary);
  font-size: 13px;
}

.job-type {
  color: var(--el-text-color-regular);
  font-size: 13px;
}

.time-text {
  color: var(--el-text-color-regular);
  font-size: 12px;
}

.duration-text {
  color: var(--el-text-color-primary);
  font-size: 13px;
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


