<script setup lang="ts">
import type { StreamingSummary } from '@/modules/streaming/composables/useStreamingService'

interface Props {
  summary: StreamingSummary | null
  lastUpdated?: string
  error?: string | null
}

defineProps<Props>()

function formatNumber(value: number | undefined, digits = 0) {
  if (value === undefined || value === null) return '--'
  return value.toLocaleString('zh-CN', { maximumFractionDigits: digits })
}
</script>

<template>
  <el-card shadow="never" class="streaming-summary">
    <template #header>
      <div class="card-header">
        <span class="card-title">运行概览</span>
        <span v-if="lastUpdated" class="updated-time">最新：{{ new Date(lastUpdated).toLocaleString('zh-CN') }}</span>
      </div>
    </template>

    <div v-if="error" class="error-box">
      <el-alert :title="error" type="error" show-icon />
    </div>

    <el-skeleton :rows="3" animated :loading="!summary">
      <template #default>
        <div class="metrics-grid">
          <div class="metric primary">
            <div class="label">活跃管道</div>
            <div class="value">{{ summary?.activePipelines ?? 0 }}/{{ summary?.pipelines ?? 0 }}</div>
            <div class="sub">窗口：{{ summary?.windowDuration ?? '--' }}</div>
          </div>
          <div class="metric">
            <div class="label">吞吐速率</div>
            <div class="value">{{ formatNumber(summary?.messagesPerSecond, 0) }}</div>
            <div class="sub">消息 / 秒</div>
          </div>
          <div class="metric">
            <div class="label">平均延迟</div>
            <div class="value">{{ formatNumber(summary?.averageLatencyMs, 0) }} ms</div>
            <el-progress :percentage="Math.min(100, Math.round((summary?.averageLatencyMs ?? 0) / 10))" :stroke-width="6" />
          </div>
          <div class="metric">
            <div class="label">消息积压</div>
            <div class="value">{{ formatNumber(summary?.backlogMessages, 0) }}</div>
            <div class="sub">Checkpoint 延迟 {{ formatNumber(summary?.checkpointLagSec, 0) }} 秒</div>
          </div>
        </div>
      </template>
    </el-skeleton>
  </el-card>
</template>

<style scoped>
.streaming-summary {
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

.updated-time {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.metric {
  padding: 16px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.35);
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.06);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.metric.primary {
  background: linear-gradient(135deg, rgba(30, 136, 229, 0.18), rgba(57, 73, 171, 0.18));
  border-color: rgba(30, 136, 229, 0.35);
}

.label {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.value {
  font-size: 22px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}

.sub {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.error-box {
  margin-bottom: 12px;
}
</style>
