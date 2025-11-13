<script setup lang="ts">
import type { RiskParitySummary } from '@/modules/risk/composables/useFactorRiskParity'

interface Props {
  summary: RiskParitySummary | null
  lastUpdated?: string
}

const props = defineProps<Props>()

function formatPercent(value: number | undefined) {
  if (value === undefined || value === null) return '--'
  return (value * 100).toFixed(2) + '%'
}
</script>

<template>
  <el-card shadow="never" class="risk-parity-summary">
    <template #header>
      <div class="card-header">
        <span class="card-title">风险平价概览</span>
        <span v-if="lastUpdated" class="updated-time">最近更新：{{ new Date(lastUpdated).toLocaleString('zh-CN') }}</span>
      </div>
    </template>

    <div class="metrics-grid">
      <div class="metric">
        <div class="metric-label">目标波动率</div>
        <div class="metric-value">{{ formatPercent(summary?.target_volatility) }}</div>
      </div>
      <div class="metric highlight">
        <div class="metric-label">实现波动率</div>
        <div class="metric-value">{{ formatPercent(summary?.realized_volatility) }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">多元化倍数</div>
        <div class="metric-value">{{ (summary?.diversification_ratio ?? 0).toFixed(2) }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">杠杆倍数</div>
        <div class="metric-value">{{ (summary?.leverage ?? 0).toFixed(2) }}x</div>
      </div>
      <div class="metric">
        <div class="metric-label">尾部风险 (95% VaR)</div>
        <div class="metric-value">{{ formatPercent(summary?.tail_risk) }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">最近再平衡</div>
        <div class="metric-value">{{ summary?.rebalanced ?? '--' }}</div>
      </div>
    </div>
  </el-card>
</template>

<style scoped>
.risk-parity-summary {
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
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 16px;
}

.metric {
  padding: 16px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.4);
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.04);
}

.metric.highlight {
  background: linear-gradient(135deg, rgba(0, 188, 212, 0.12), rgba(0, 151, 167, 0.18));
}

.metric-label {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.metric-value {
  margin-top: 8px;
  font-size: 20px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}
</style>
