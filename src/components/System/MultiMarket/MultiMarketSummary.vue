<script setup lang="ts">
import type { AdapterSummary } from '@/modules/system/composables/useMultiMarketAdapter'

interface Props {
  summary: AdapterSummary | null
  lastUpdated?: string
  marketHealth: { total: number; online: number; degraded: number; offline: number }
  activeTasks: number
  error?: string | null
}

defineProps<Props>()

function formatPercent(value: number | undefined) {
  if (value === undefined || value === null) return '--'
  return (value * 100).toFixed(1) + '%'
}
</script>

<template>
  <el-card shadow="never" class="multi-market-summary">
    <template #header>
      <div class="card-header">
        <span class="card-title">接入概览</span>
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
            <div class="label">活跃市场</div>
            <div class="value">{{ summary?.activeMarkets ?? 0 }}/{{ summary?.totalMarkets ?? 0 }}</div>
            <div class="sub">在线 {{ marketHealth.online }} · 降级 {{ marketHealth.degraded }} · 离线 {{ marketHealth.offline }}</div>
          </div>
          <div class="metric">
            <div class="label">平均延迟</div>
            <div class="value">{{ summary?.averageLatency ?? 0 }} ms</div>
            <el-progress :percentage="Math.min(100, Math.round((summary?.averageLatency ?? 0) / 6))" :stroke-width="6" status="warning" />
          </div>
          <div class="metric">
            <div class="label">数据覆盖率</div>
            <div class="value">{{ formatPercent(summary?.overallCoverage) }}</div>
            <div class="sub">覆盖 {{ Math.round((summary?.overallCoverage ?? 0) * 100) }}%</div>
          </div>
          <div class="metric">
            <div class="label">成功率</div>
            <div class="value">{{ formatPercent(summary?.successRate) }}</div>
            <el-progress :percentage="Math.round((summary?.successRate ?? 0) * 100)" :stroke-width="6" status="success" />
          </div>
          <div class="metric">
            <div class="label">活跃同步任务</div>
            <div class="value">{{ activeTasks }}</div>
            <div class="sub">总任务 {{ summary?.activeTasks ?? 0 }}</div>
          </div>
        </div>
      </template>
    </el-skeleton>
  </el-card>
</template>

<style scoped>
.multi-market-summary {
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
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.05);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.metric.highlight {
  background: linear-gradient(135deg, rgba(2, 136, 209, 0.18), rgba(38, 166, 154, 0.18));
  border-color: rgba(2, 136, 209, 0.35);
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
