<script setup lang="ts">
import type { StreamingAlert } from '@/modules/streaming/composables/useStreamingService'

interface Props {
  alerts: StreamingAlert[]
  loading: boolean
}

defineProps<Props>()
</script>

<template>
  <el-card shadow="never" class="alert-timeline" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">事件日志</span>
      </div>
    </template>

    <el-timeline v-if="!loading && alerts.length" class="timeline">
      <el-timeline-item
        v-for="alert in alerts"
        :key="alert.id"
        :timestamp="new Date(alert.timestamp).toLocaleString('zh-CN')"
        :type="alert.level === 'danger' ? 'danger' : alert.level === 'warning' ? 'warning' : 'primary'"
      >
        <div class="alert-item">
          <div class="header">
            <span class="component">{{ alert.component }}</span>
            <el-tag :type="alert.level" size="small">
              {{ alert.level === 'danger' ? '严重' : alert.level === 'warning' ? '警告' : '信息' }}
            </el-tag>
          </div>
          <div class="message">{{ alert.message }}</div>
        </div>
      </el-timeline-item>
    </el-timeline>

    <el-empty v-else-if="!loading" description="暂无事件" />
  </el-card>
</template>

<style scoped>
.alert-timeline {
  border-radius: 12px;
  margin-bottom: 20px;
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

.timeline {
  max-height: 360px;
  overflow-y: auto;
  padding-right: 6px;
}

.alert-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.message {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.component {
  font-size: 14px;
}
</style>
