<script setup lang="ts">
import type { ErrorEventItem } from '@/modules/system/composables/useErrorMonitoring'

interface Props {
  events: ErrorEventItem[]
  loading: boolean
}

defineProps<Props>()
</script>

<template>
  <el-card shadow="never" class="event-table" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">错误事件</span>
      </div>
    </template>

    <el-table :data="events" stripe style="width: 100%" empty-text="暂无错误事件">
      <el-table-column prop="service" label="服务" min-width="200" show-overflow-tooltip />
      <el-table-column prop="level" label="等级" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="row.level === 'critical' ? 'danger' : row.level === 'warning' ? 'warning' : 'info'" size="small" effect="dark">
            {{ row.level === 'critical' ? '严重' : row.level === 'warning' ? '警告' : '提示' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="message" label="描述" min-width="260" show-overflow-tooltip />
      <el-table-column prop="count" label="次数" width="120" align="center" sortable />
      <el-table-column prop="status" label="状态" width="140" align="center">
        <template #default="{ row }">
          <el-tag
            :type="row.status === 'open' ? 'danger' : row.status === 'acknowledged' ? 'warning' : 'success'"
            size="small"
          >
            {{ row.status === 'open' ? '未解决' : row.status === 'acknowledged' ? '已接单' : '已解决' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="assignee" label="负责人" width="160" align="center">
        <template #default="{ row }">
          {{ row.assignee ?? '未分配' }}
        </template>
      </el-table-column>
      <el-table-column prop="lastOccurredAt" label="最后发生" width="200" align="center">
        <template #default="{ row }">
          {{ new Date(row.lastOccurredAt).toLocaleString('zh-CN') }}
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.event-table {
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
