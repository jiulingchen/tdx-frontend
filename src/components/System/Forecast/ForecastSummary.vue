<script setup lang="ts">
import type { ForecastSummary } from '@/modules/system/composables/useFactorForecast'

interface Props {
  summary: ForecastSummary | null
  lastUpdated?: string
  activeModel: string
  signalText: string
  error?: string | null
}

defineProps<Props>()
</script>

<template>
  <el-card shadow="never" class="forecast-summary">
    <template #header>
      <div class="card-header">
        <span class="card-title">预测概览</span>
        <span v-if="lastUpdated" class="updated-time">最新：{{ new Date(lastUpdated).toLocaleString('zh-CN') }}</span>
      </div>
    </template>

    <div v-if="error" class="error-box">
      <el-alert :title="error" type="error" show-icon />
    </div>

    <el-skeleton :rows="3" animated :loading="!summary">
      <template #default>
        <div class="metrics-grid">
          <div class="metric highlight">
            <div class="label">当前模型</div>
            <div class="value">{{ activeModel }}</div>
            <div class="sub">上次训练 {{ summary?.retrainAt ? new Date(summary.retrainAt).toLocaleString('zh-CN') : '--' }}</div>
          </div>
          <div class="metric">
            <div class="label">预测区间</div>
            <div class="value">{{ summary?.horizon ?? '--' }}</div>
            <div class="sub">信号强度 {{ ((summary?.signalStrength ?? 0) * 100).toFixed(0) }}%</div>
          </div>
          <div class="metric">
            <div class="label">信号解读</div>
            <div class="value">{{ signalText }}</div>
            <div class="sub">趋势：{{ summary?.trend === 'up' ? '上行' : summary?.trend === 'down' ? '下行' : '震荡' }}</div>
          </div>
        </div>
      </template>
    </el-skeleton>
  </el-card>
</template>

<style scoped>
.forecast-summary {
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
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.metric {
  padding: 16px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.05);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.metric.highlight {
  background: linear-gradient(135deg, rgba(63, 81, 181, 0.18), rgba(33, 150, 243, 0.18));
  border-color: rgba(63, 81, 181, 0.35);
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
