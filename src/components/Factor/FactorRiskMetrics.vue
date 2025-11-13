<script setup lang="ts">
import { defineProps } from 'vue'
import type { FactorRiskMetrics } from '@/modules/factor/composables/useFactorRiskControl'

interface Props {
  metrics: FactorRiskMetrics | null
  loading?: boolean
}

const props = defineProps<Props>()

// 格式化百分比
function formatPercent(value: number | undefined): string {
  if (value === undefined || value === null) return '-'
  return (value * 100).toFixed(2) + '%'
}

// 格式化数值
function formatValue(value: number | undefined): string {
  if (value === undefined || value === null) return '-'
  return value.toFixed(4)
}

// 获取指标类型
function getMetricType(value: number | undefined, isPositive: boolean = false): 'success' | 'warning' | 'danger' | 'info' {
  if (value === undefined || value === null) return 'info'
  if (isPositive) {
    return value > 0 ? 'success' : 'danger'
  }
  return 'info'
}
</script>

<template>
  <el-card shadow="never" class="risk-metrics-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">风险指标</span>
      </div>
    </template>
    <div v-if="metrics" class="metrics-grid">
      <div class="metric-item">
        <div class="metric-label">最大回撤</div>
        <div class="metric-value danger">{{ formatPercent(metrics.max_drawdown) }}</div>
      </div>
      <div class="metric-item">
        <div class="metric-label">VaR(95%)</div>
        <div class="metric-value danger">{{ formatPercent(metrics.var_95) }}</div>
      </div>
      <div class="metric-item">
        <div class="metric-label">CVaR(95%)</div>
        <div class="metric-value danger">{{ formatPercent(metrics.cvar_95) }}</div>
      </div>
      <div class="metric-item">
        <div class="metric-label">信息比率</div>
        <el-tag :type="getMetricType(metrics.information_ratio, true)" size="small" effect="dark" class="metric-tag">
          {{ formatValue(metrics.information_ratio) }}
        </el-tag>
      </div>
      <div class="metric-item">
        <div class="metric-label">波动率</div>
        <div class="metric-value">{{ formatPercent(metrics.volatility) }}</div>
      </div>
      <div class="metric-item">
        <div class="metric-label">Beta</div>
        <div class="metric-value">{{ formatValue(metrics.beta) }}</div>
      </div>
      <div class="metric-item">
        <div class="metric-label">Alpha</div>
        <el-tag :type="getMetricType(metrics.alpha, true)" size="small" effect="dark" class="metric-tag">
          {{ formatPercent(metrics.alpha) }}
        </el-tag>
      </div>
      <div class="metric-item">
        <div class="metric-label">夏普比率</div>
        <el-tag :type="getMetricType(metrics.sharpe_ratio, true)" size="small" effect="dark" class="metric-tag">
          {{ formatValue(metrics.sharpe_ratio) }}
        </el-tag>
      </div>
      <div class="metric-item">
        <div class="metric-label">索提诺比率</div>
        <el-tag :type="getMetricType(metrics.sortino_ratio, true)" size="small" effect="dark" class="metric-tag">
          {{ formatValue(metrics.sortino_ratio) }}
        </el-tag>
      </div>
    </div>
    <el-empty v-else description="暂无风险指标数据" />
  </el-card>
</template>

<style scoped>
.risk-metrics-card {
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

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  padding: 10px 0;
}

.metric-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border-radius: 8px;
  background: var(--el-fill-color-lighter);
  transition: all 0.3s ease;
}

.metric-item:hover {
  background: var(--el-fill-color-light);
  transform: translateY(-2px);
}

.metric-label {
  font-size: 13px;
  color: var(--el-text-color-secondary);
  font-weight: 500;
}

.metric-value {
  font-size: 18px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}

.metric-value.danger {
  color: var(--el-color-danger);
}

.metric-tag {
  font-size: 14px;
  padding: 4px 12px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .metrics-grid {
    grid-template-columns: 1fr;
  }
}
</style>


