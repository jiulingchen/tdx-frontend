<script setup lang="ts">
interface GpuEvent {
  timestamp: string
  node: string
  message: string
  severity: 'info' | 'warning' | 'danger'
  value?: number
}

interface Props {
  events: GpuEvent[]
  loading: boolean
}

const props = defineProps<Props>()
</script>

<template>
  <el-card shadow="never" class="gpu-signal-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">告警与信号</span>
      </div>
    </template>

    <el-timeline v-if="!loading && events.length > 0" class="signal-timeline">
      <el-timeline-item
        v-for="event in events"
        :key="event.timestamp + event.node + event.message"
        :timestamp="new Date(event.timestamp).toLocaleString('zh-CN')"
        :type="event.severity === 'danger' ? 'danger' : event.severity === 'warning' ? 'warning' : 'primary'"
      >
        <div class="event-item">
          <div class="event-header">
            <span class="node">{{ event.node }}</span>
            <el-tag :type="event.severity" size="small">
              {{ event.severity === 'danger' ? '告警' : event.severity === 'warning' ? '注意' : '信息' }}
            </el-tag>
          </div>
          <div class="event-message">{{ event.message }}</div>
          <div v-if="event.value !== undefined" class="event-value">指标：{{ event.value.toFixed(1) }}%</div>
        </div>
      </el-timeline-item>
    </el-timeline>

    <el-empty v-else-if="!loading" description="暂无事件" />
  </el-card>
</template>

<style scoped>
.gpu-signal-card {
  border-radius: 12px;
  height: 100%;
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

.signal-timeline {
  max-height: 360px;
  overflow-y: auto;
  padding-right: 6px;
}

.event-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.event-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.event-message {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.event-value {
  font-size: 12px;
  color: var(--el-text-color-primary);
}

.node {
  font-size: 14px;
}
</style>
