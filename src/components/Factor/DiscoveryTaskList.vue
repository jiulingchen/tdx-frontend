<script setup lang="ts">
import { computed } from 'vue'
import { Refresh, View, Close } from '@element-plus/icons-vue'
import type { DiscoveryTask } from '@/modules/factor/composables/useMlFactorDiscovery'

interface Props {
  tasks: DiscoveryTask[]
  loading: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'refresh'): void
  (e: 'view', task: DiscoveryTask): void
  (e: 'cancel', task: DiscoveryTask): void
}>()

function handleRefresh() {
  emit('refresh')
}

function handleView(task: DiscoveryTask) {
  emit('view', task)
}

function handleCancel(task: DiscoveryTask) {
  emit('cancel', task)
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
      return '等待中'
    case 'failed':
      return '失败'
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
  <el-card shadow="never" class="discovery-task-list-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">发现任务</span>
        <el-button
          type="primary"
          :icon="Refresh"
          size="small"
          @click="handleRefresh"
        >
          刷新
        </el-button>
      </div>
    </template>
    <div v-if="tasks.length > 0" class="tasks-list">
      <div
        v-for="task in tasks"
        :key="task.id"
        class="task-item"
        :class="`task-${task.status}`"
      >
        <div class="task-header">
          <div class="task-info">
            <span class="task-name">{{ task.name }}</span>
            <el-tag :type="getStatusType(task.status)" size="small" effect="dark">
              {{ getStatusText(task.status) }}
            </el-tag>
          </div>
          <div class="task-actions">
            <el-button
              type="primary"
              link
              size="small"
              :icon="View"
              @click="handleView(task)"
            >
              查看
            </el-button>
            <el-button
              v-if="task.status === 'running' || task.status === 'pending'"
              type="danger"
              link
              size="small"
              :icon="Close"
              @click="handleCancel(task)"
            >
              取消
            </el-button>
          </div>
        </div>
        <div class="task-body">
          <div class="task-progress">
            <el-progress
              :percentage="task.progress"
              :status="task.status === 'failed' ? 'exception' : undefined"
              :stroke-width="8"
            />
          </div>
          <div class="task-details">
            <div class="detail-item">
              <span class="detail-label">发现的因子:</span>
              <span class="detail-value">{{ task.discovered_factors?.length || 0 }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">开始时间:</span>
              <span class="detail-value">{{ formatDateTime(task.start_time) }}</span>
            </div>
            <div v-if="task.end_time" class="detail-item">
              <span class="detail-label">结束时间:</span>
              <span class="detail-value">{{ formatDateTime(task.end_time) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <el-empty v-else description="暂无发现任务" />
  </el-card>
</template>

<style scoped>
.discovery-task-list-card {
  border-radius: 8px;
  margin-bottom: 24px;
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

.tasks-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.task-item {
  padding: 16px;
  border-radius: 8px;
  border: 1px solid var(--el-border-color-lighter);
  background: var(--el-fill-color-lighter);
  transition: all 0.3s ease;
}

.task-item:hover {
  border-color: var(--el-color-primary);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.task-item.task-running {
  border-left: 4px solid var(--el-color-primary);
}

.task-item.task-completed {
  border-left: 4px solid var(--el-color-success);
}

.task-item.task-failed {
  border-left: 4px solid var(--el-color-danger);
}

.task-item.task-pending {
  border-left: 4px solid var(--el-color-info);
}

.task-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.task-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.task-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.task-actions {
  display: flex;
  gap: 8px;
}

.task-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-progress {
  margin-bottom: 8px;
}

.task-details {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.detail-label {
  color: var(--el-text-color-secondary);
}

.detail-value {
  color: var(--el-text-color-primary);
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .task-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .task-details {
    flex-direction: column;
    gap: 8px;
  }
}
</style>

