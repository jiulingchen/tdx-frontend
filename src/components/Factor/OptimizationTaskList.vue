<script setup lang="ts">
import { computed } from 'vue'
import { Search, Refresh, Plus, View, Delete, Close } from '@element-plus/icons-vue'
import type { OptimizationTask } from '@/modules/factor/composables/useMultiFactorOptimizer'

interface Props {
  tasks: OptimizationTask[]
  loading: boolean
  keyword: string
  statusFilter: string
  methodFilter: string
  page: number
  pageSize: number
  total: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:keyword', val: string): void
  (e: 'update:statusFilter', val: string): void
  (e: 'update:methodFilter', val: string): void
  (e: 'search'): void
  (e: 'refresh'): void
  (e: 'create'): void
  (e: 'view', task: OptimizationTask): void
  (e: 'delete', task: OptimizationTask): void
  (e: 'cancel', task: OptimizationTask): void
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

function handleCreate() {
  emit('create')
}

function handleView(task: OptimizationTask) {
  emit('view', task)
}

function handleDelete(task: OptimizationTask) {
  emit('delete', task)
}

function handleCancel(task: OptimizationTask) {
  emit('cancel', task)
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
    case 'completed':
      return 'success'
    case 'running':
      return 'primary'
    case 'pending':
      return 'info'
    case 'failed':
      return 'danger'
    case 'cancelled':
      return 'warning'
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
    case 'pending':
      return '待执行'
    case 'failed':
      return '失败'
    case 'cancelled':
      return '已取消'
    default:
      return status
  }
}

// 获取优化方法文本
function getMethodText(method: string): string {
  const methodMap: Record<string, string> = {
    'gradient_descent': '梯度下降',
    'genetic_algorithm': '遗传算法',
    'particle_swarm': '粒子群',
    'simulated_annealing': '模拟退火',
    'bayesian_optimization': '贝叶斯优化'
  }
  return methodMap[method] || method
}

// 获取目标文本
function getObjectiveText(objective: string): string {
  const objectiveMap: Record<string, string> = {
    'maximize_sharpe': '最大化夏普比率',
    'minimize_volatility': '最小化波动率',
    'maximize_return': '最大化收益',
    'minimize_var': '最小化VaR',
    'custom': '自定义'
  }
  return objectiveMap[objective] || objective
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
  <div class="optimization-task-list">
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
        <el-option label="待执行" value="pending" />
        <el-option label="运行中" value="running" />
        <el-option label="已完成" value="completed" />
        <el-option label="失败" value="failed" />
        <el-option label="已取消" value="cancelled" />
      </el-select>

      <el-select
        v-model="localMethodFilter"
        placeholder="选择优化方法"
        clearable
        class="method-select"
        @change="handleSearch"
      >
        <el-option label="全部" value="" />
        <el-option label="梯度下降" value="gradient_descent" />
        <el-option label="遗传算法" value="genetic_algorithm" />
        <el-option label="粒子群" value="particle_swarm" />
        <el-option label="模拟退火" value="simulated_annealing" />
        <el-option label="贝叶斯优化" value="bayesian_optimization" />
      </el-select>

      <el-input
        v-model="localKeyword"
        placeholder="搜索任务名称、描述或因子"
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
        新建优化任务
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

    <!-- 任务列表表格 -->
    <el-table
      :data="tasks"
      :loading="loading"
      stripe
      style="width: 100%"
      empty-text="暂无优化任务"
      class="tasks-table"
    >
      <el-table-column prop="name" label="任务名称" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="task-name">{{ row.name }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="factors" label="因子数量" width="120" align="center">
        <template #default="{ row }">
          <el-tag type="info" size="small">{{ row.factors.length }}</el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="objective" label="优化目标" width="150" align="center">
        <template #default="{ row }">
          <span class="objective-text">{{ getObjectiveText(row.objective) }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="optimization_method" label="优化方法" width="130" align="center">
        <template #default="{ row }">
          <el-tag type="primary" size="small">{{ getMethodText(row.optimization_method) }}</el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)" size="small" effect="dark">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column v-if="tasks.some(t => t.progress !== undefined)" prop="progress" label="进度" width="150" align="center">
        <template #default="{ row }">
          <el-progress
            v-if="row.progress !== undefined"
            :percentage="row.progress"
            :status="row.status === 'failed' ? 'exception' : row.status === 'completed' ? 'success' : undefined"
            :stroke-width="8"
          />
          <span v-else class="muted">-</span>
        </template>
      </el-table-column>

      <el-table-column prop="created_at" label="创建时间" width="180" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="time-text">{{ formatDateTime(row.created_at) }}</span>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="200" fixed="right">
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
              v-if="row.status === 'running' || row.status === 'pending'"
              type="warning"
              link
              size="small"
              :icon="Close"
              @click="handleCancel(row)"
            >
              取消
            </el-button>
            <el-button
              v-if="row.status === 'completed' || row.status === 'failed' || row.status === 'cancelled'"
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
.optimization-task-list {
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

.status-select,
.method-select {
  width: 150px;
}

.search-input {
  flex: 1;
  min-width: 300px;
  max-width: 400px;
}

.tasks-table {
  border-radius: 8px;
}

.task-name {
  font-weight: 600;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.objective-text {
  color: var(--el-text-color-primary);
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

