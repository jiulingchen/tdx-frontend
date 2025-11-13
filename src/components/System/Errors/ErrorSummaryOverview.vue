<script setup lang="ts">
import type { ErrorSummary } from '@/modules/system/composables/useErrorMonitoring'

interface Props {
  summary: ErrorSummary | null
  lastUpdated?: string
  resolvedRateText: string
  error?: string | null
}

defineProps<Props>()

function formatPercent(value: number | undefined) {
  if (value === undefined || value === null) return '--'
  return (value * 100).toFixed(1) + '%'
}
</script>

<template>
  <el-card shadow="never" class="error-summary">
    <template #header>
      <div class="card-header">
        <span class="card-title">错误概览</span>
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
            <div class="label">累计错误</div>
            <div class="value">{{ summary?.totalErrors ?? 0 }}</div>
            <div class="sub">近 24 小时 {{ summary?.rolling24h ?? 0 }}</div>
          </div>
          <div class="metric">
            <div class="label">未解决事件</div>
            <div class="value">{{ summary?.openIncidents ?? 0 }}</div>
            <div class="sub">平均处理 {{ summary?.meanTimeToResolve ?? 0 }} 分钟</div>
          </div>
          <div class="metric">
            <div class="label">解决率</div>
            <div class="value">{{ formatPercent(summary?.resolvedRate) }}</div>
            <el-progress :percentage="Math.round((summary?.resolvedRate ?? 0) * 100)" :stroke-width="6" status="success" />
            <div class="sub">整体表现：{{ resolvedRateText }}</div>
          </div>
          <div class="metric">
            <div class="label">最近部署</div>
            <div class="value">{{ summary?.lastDeployment ? new Date(summary.lastDeployment).toLocaleString('zh-CN') : '--' }}</div>
            <div class="sub">关注部署后异常波动</div>
          </div>
        </div>
      </template>
    </el-skeleton>
  </el-card>
</template>

<style scoped>
.error-summary {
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
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.06);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.metric.highlight {
  background: linear-gradient(135deg, rgba(244, 67, 54, 0.16), rgba(255, 152, 0, 0.18));
  border-color: rgba(244, 67, 54, 0.28);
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
