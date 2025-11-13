<script setup lang="ts">
import { defineProps } from 'vue'
import type { PerformanceMetrics } from '@/modules/factor/composables/usePerformanceMonitor'

interface Props {
  metrics: PerformanceMetrics | null
  loading?: boolean
}

const props = defineProps<Props>()

// 格式化百分比
function formatPercent(value: number | undefined): string {
  if (value === undefined || value === null) return '-'
  return (value * 100).toFixed(1) + '%'
}

// 格式化时长
function formatDuration(seconds: number | undefined): string {
  if (seconds === undefined || seconds === null) return '-'
  if (seconds < 60) return seconds.toFixed(1) + '秒'
  if (seconds < 3600) return (seconds / 60).toFixed(1) + '分钟'
  return (seconds / 3600).toFixed(2) + '小时'
}

// 获取状态类型
function getStatusType(value: number | undefined, threshold: number = 0.8): 'success' | 'warning' | 'danger' | 'info' {
  if (value === undefined || value === null) return 'info'
  if (value >= threshold) return 'danger'
  if (value >= threshold * 0.7) return 'warning'
  return 'success'
}
</script>

<template>
  <div class="performance-metrics-grid" v-loading="loading">
    <!-- 计算任务指标 -->
    <el-card shadow="never" class="metrics-card" v-if="metrics">
      <template #header>
        <div class="card-header">
          <span class="card-title">计算任务</span>
        </div>
      </template>
      <div class="metrics-content">
        <div class="metric-item">
          <div class="metric-label">总任务数</div>
          <div class="metric-value">{{ metrics.compute_jobs.total }}</div>
        </div>
        <div class="metric-item">
          <div class="metric-label">运行中</div>
          <el-tag type="primary" size="small" effect="dark">{{ metrics.compute_jobs.running }}</el-tag>
        </div>
        <div class="metric-item">
          <div class="metric-label">队列中</div>
          <el-tag type="warning" size="small" effect="dark">{{ metrics.compute_jobs.queued }}</el-tag>
        </div>
        <div class="metric-item">
          <div class="metric-label">已完成</div>
          <el-tag type="success" size="small" effect="dark">{{ metrics.compute_jobs.completed }}</el-tag>
        </div>
        <div class="metric-item">
          <div class="metric-label">失败</div>
          <el-tag type="danger" size="small" effect="dark">{{ metrics.compute_jobs.failed }}</el-tag>
        </div>
        <div class="metric-item">
          <div class="metric-label">平均执行时长</div>
          <div class="metric-value">{{ formatDuration(metrics.compute_jobs.average_duration) }}</div>
        </div>
      </div>
    </el-card>

    <!-- GPU利用率 -->
    <el-card shadow="never" class="metrics-card" v-if="metrics">
      <template #header>
        <div class="card-header">
          <span class="card-title">GPU利用率</span>
        </div>
      </template>
      <div class="metrics-content">
        <div class="metric-item">
          <div class="metric-label">总GPU数</div>
          <div class="metric-value">{{ metrics.gpu_utilization.total_gpus }}</div>
        </div>
        <div class="metric-item">
          <div class="metric-label">使用中</div>
          <div class="metric-value">{{ metrics.gpu_utilization.used_gpus }}</div>
        </div>
        <div class="metric-item">
          <div class="metric-label">利用率</div>
          <el-tag :type="getStatusType(metrics.gpu_utilization.utilization_rate)" size="small" effect="dark">
            {{ formatPercent(metrics.gpu_utilization.utilization_rate) }}
          </el-tag>
        </div>
        <div class="metric-item">
          <div class="metric-label">内存使用率</div>
          <el-tag :type="getStatusType(metrics.gpu_utilization.memory_usage)" size="small" effect="dark">
            {{ formatPercent(metrics.gpu_utilization.memory_usage) }}
          </el-tag>
        </div>
        <div class="metric-item">
          <div class="metric-label">温度</div>
          <div class="metric-value">{{ metrics.gpu_utilization.temperature }}°C</div>
        </div>
      </div>
    </el-card>

    <!-- 队列延迟 -->
    <el-card shadow="never" class="metrics-card" v-if="metrics">
      <template #header>
        <div class="card-header">
          <span class="card-title">队列延迟</span>
        </div>
      </template>
      <div class="metrics-content">
        <div class="metric-item">
          <div class="metric-label">平均等待时间</div>
          <div class="metric-value">{{ formatDuration(metrics.queue_latency.average_wait_time) }}</div>
        </div>
        <div class="metric-item">
          <div class="metric-label">最大等待时间</div>
          <div class="metric-value">{{ formatDuration(metrics.queue_latency.max_wait_time) }}</div>
        </div>
        <div class="metric-item">
          <div class="metric-label">队列长度</div>
          <el-tag :type="getStatusType(metrics.queue_latency.queue_length / 100, 0.8)" size="small" effect="dark">
            {{ metrics.queue_latency.queue_length }}
          </el-tag>
        </div>
        <div class="metric-item">
          <div class="metric-label">处理速率</div>
          <div class="metric-value">{{ metrics.queue_latency.processing_rate.toFixed(2) }} 任务/秒</div>
        </div>
      </div>
    </el-card>

    <!-- SLA告警 -->
    <el-card shadow="never" class="metrics-card alerts-card" v-if="metrics && metrics.sla_alerts.length > 0">
      <template #header>
        <div class="card-header">
          <span class="card-title">SLA告警</span>
          <el-badge :value="metrics.sla_alerts.length" :max="99" class="alert-badge">
            <el-icon><Bell /></el-icon>
          </el-badge>
        </div>
      </template>
      <div class="alerts-list">
        <div
          v-for="alert in metrics.sla_alerts.slice(0, 5)"
          :key="alert.id"
          class="alert-item"
          :class="`alert-${alert.type}`"
        >
          <div class="alert-header">
            <el-tag :type="alert.type === 'critical' ? 'danger' : alert.type === 'error' ? 'warning' : 'info'" size="small">
              {{ alert.type === 'critical' ? '严重' : alert.type === 'error' ? '错误' : '警告' }}
            </el-tag>
            <span class="alert-metric">{{ alert.metric }}</span>
          </div>
          <div class="alert-message">{{ alert.message }}</div>
          <div class="alert-details">
            <span>当前值: {{ alert.current_value }}</span>
            <span>阈值: {{ alert.threshold }}</span>
          </div>
        </div>
        <div v-if="metrics.sla_alerts.length > 5" class="alert-more">
          还有 {{ metrics.sla_alerts.length - 5 }} 条告警...
        </div>
      </div>
    </el-card>
  </div>
</template>

<script lang="ts">
import { Bell } from '@element-plus/icons-vue'
</script>

<style scoped>
.performance-metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.metrics-card {
  border-radius: 8px;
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

.alert-badge {
  margin-left: 8px;
}

.metrics-content {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  padding: 10px 0;
}

.metric-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.metric-label {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  font-weight: 500;
}

.metric-value {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.alerts-card {
  grid-column: 1 / -1;
}

.alerts-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 10px 0;
}

.alert-item {
  padding: 12px;
  border-radius: 6px;
  border-left: 4px solid;
  background: var(--el-fill-color-lighter);
}

.alert-item.alert-critical {
  border-left-color: var(--el-color-danger);
  background: rgba(245, 108, 108, 0.1);
}

.alert-item.alert-error {
  border-left-color: var(--el-color-warning);
  background: rgba(230, 162, 60, 0.1);
}

.alert-item.alert-warning {
  border-left-color: var(--el-color-info);
  background: rgba(144, 147, 153, 0.1);
}

.alert-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.alert-metric {
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.alert-message {
  font-size: 13px;
  color: var(--el-text-color-regular);
  margin-bottom: 6px;
}

.alert-details {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.alert-more {
  text-align: center;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  padding: 8px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .performance-metrics-grid {
    grid-template-columns: 1fr;
  }

  .metrics-content {
    grid-template-columns: 1fr;
  }
}
</style>


