<script setup lang="ts">
import type { ArbitrageSummary } from '@/modules/risk/composables/useCrossMarketArbitrage'

interface Props {
  summary: ArbitrageSummary | null
}

const props = defineProps<Props>()

function formatPercent(value: number | undefined) {
  if (value === undefined || value === null) return '--'
  return (value * 100).toFixed(2) + '%'
}
</script>

<template>
  <el-card shadow="never" class="arbitrage-summary">
    <template #header>
      <div class="card-header">
        <span class="card-title">策略概览</span>
        <span v-if="summary?.last_refresh" class="updated-time">最近刷新：{{ new Date(summary.last_refresh).toLocaleString('zh-CN') }}</span>
      </div>
    </template>

    <div class="metrics-grid">
      <div class="metric highlight">
        <div class="metric-label">年化收益</div>
        <div class="metric-value">{{ formatPercent(summary?.annualized_return) }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">夏普比率</div>
        <div class="metric-value">{{ (summary?.sharpe_ratio ?? 0).toFixed(2) }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">最大回撤</div>
        <div class="metric-value">{{ formatPercent(summary?.max_drawdown) }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">胜率</div>
        <div class="metric-value">{{ formatPercent(summary?.win_rate) }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">平均持仓天数</div>
        <div class="metric-value">{{ (summary?.avg_holding_days ?? 0).toFixed(1) }} 天</div>
      </div>
      <div class="metric">
        <div class="metric-label">当前持仓</div>
        <div class="metric-value">{{ summary?.open_positions ?? 0 }}</div>
      </div>
    </div>
  </el-card>
</template>

<style scoped>
.arbitrage-summary {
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
  background: linear-gradient(135deg, rgba(33, 150, 243, 0.12), rgba(13, 110, 253, 0.18));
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
