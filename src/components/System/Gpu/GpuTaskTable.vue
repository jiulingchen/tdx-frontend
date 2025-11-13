<script setup lang="ts">
import type { Task } from '@/modules/gpu/gpuMonitorApiService'

interface Props {
  tasks: Task[]
  loading: boolean
  taskStats: {
    statusMap: Record<string, number>
    typeMap: Record<string, number>
  }
}

const props = defineProps<Props>()

function formatDuration(minutes: number) {
  if (!minutes && minutes !== 0) return '-'
  if (minutes < 60) {
    return `${minutes} 分钟`
  }
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours} 小时 ${mins} 分钟`
}
</script>

<template>
  <el-card shadow="never" class="gpu-task-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">任务队列</span>
        <div class="tag-group">
          <el-tag v-for="(count, status) in taskStats.statusMap" :key="status" size="small" type="info">
            {{ status }}：{{ count }}
          </el-tag>
        </div>
      </div>
    </template>

    <el-table
      :data="tasks"
      stripe
      style="width: 100%"
      empty-text="暂无任务"
    >
      <el-table-column prop="id" label="任务 ID" min-width="160" show-overflow-tooltip />
      <el-table-column prop="type" label="类型" width="140" align="center" />
      <el-table-column prop="status" label="状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag
            :type="row.status === 'running' ? 'success' : row.status === 'pending' ? 'warning' : row.status === 'failed' ? 'danger' : 'info'"
            size="small"
            effect="dark"
          >
            {{ row.status === 'running' ? '运行中' : row.status === 'pending' ? '排队中' : row.status === 'completed' ? '已完成' : '失败' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="priority" label="优先级" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="row.priority >= 90 ? 'danger' : row.priority >= 70 ? 'warning' : 'info'" size="small">
            {{ row.priority }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="duration" label="运行时长" width="180" align="center">
        <template #default="{ row }">
          {{ formatDuration(row.duration) }}
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.gpu-task-card {
  border-radius: 12px;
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

.tag-group {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
