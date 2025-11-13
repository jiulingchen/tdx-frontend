<script setup lang="ts">
import type { SyncTask } from '@/modules/system/composables/useMultiMarketAdapter'

interface Props {
  tasks: SyncTask[]
  loading: boolean
}

defineProps<Props>()

function formatDuration(startedAt: string) {
  if (!startedAt) return '--'
  const start = new Date(startedAt).getTime()
  const now = Date.now()
  const diff = Math.max(0, now - start)
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes} 分钟`
  const hours = Math.floor(minutes / 60)
  const remain = minutes % 60
  return `${hours} 小时 ${remain} 分`
}
</script>

<template>
  <el-card shadow="never" class="sync-task-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">同步任务</span>
      </div>
    </template>

    <el-table :data="tasks" stripe style="width: 100%" empty-text="暂无任务">
      <el-table-column prop="market" label="市场" min-width="200" show-overflow-tooltip />
      <el-table-column prop="type" label="类型" width="140" align="center">
        <template #default="{ row }">
          {{ row.type === 'full' ? '全量同步' : row.type === 'incremental' ? '增量同步' : '一致性校验' }}
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="140" align="center">
        <template #default="{ row }">
          <el-tag
            :type="row.status === 'running' ? 'success' : row.status === 'pending' ? 'warning' : row.status === 'failed' ? 'danger' : 'info'"
            size="small"
          >
            {{ row.status === 'running' ? '执行中' : row.status === 'pending' ? '排队中' : row.status === 'completed' ? '已完成' : '失败' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="progress" label="进度" width="160" align="center">
        <template #default="{ row }">
          <el-progress :percentage="row.progress" :stroke-width="6" :status="row.status === 'failed' ? 'exception' : undefined" />
        </template>
      </el-table-column>
      <el-table-column prop="startedAt" label="已运行" width="160" align="center">
        <template #default="{ row }">
          {{ formatDuration(row.startedAt) }}
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.sync-task-card {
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
</style>
