<script setup lang="ts">
import { computed } from 'vue'
import type { PerformanceAttributionSummary } from '@/modules/risk/composables/usePerformanceAttribution'

interface Props {
  summary: PerformanceAttributionSummary | null
  lastUpdated?: string
}

const props = defineProps<Props>()

const allocationSelectionData = computed(() => {
  const allocation = props.summary?.allocation_effect ?? 0
  const selection = props.summary?.selection_effect ?? 0
  const interaction = props.summary?.interaction_effect ?? 0
  return [
    { label: '配置贡献', value: allocation },
    { label: '选股贡献', value: selection },
    { label: '交互贡献', value: interaction },
  ]
})

function formatPercent(value: number | undefined) {
  if (value === undefined || value === null) return '--'
  return (value * 100).toFixed(2) + '%'
}

function formatNumber(value: number | undefined) {
  if (value === undefined || value === null) return '--'
  return value.toFixed(2)
}
</script>

<template>
  <el-card shadow="never" class="pa-summary-card">
    <template #header>
      <div class="card-header">
        <div class="header-content">
          <span class="card-title">绩效概览</span>
          <span v-if="summary?.period" class="period-tag">{{ summary.period }}</span>
        </div>
        <div class="updated-time" v-if="lastUpdated">
          最近更新：{{ new Date(lastUpdated).toLocaleString('zh-CN') }}
        </div>
      </div>
    </template>

    <div class="metrics-grid">
      <div class="metric primary">
        <div class="metric-label">组合收益</div>
        <div class="metric-value">{{ formatPercent(summary?.portfolio_return) }}</div>
        <div class="metric-sub">Benchmark: {{ formatPercent(summary?.benchmark_return) }}</div>
      </div>
      <div class="metric highlight">
        <div class="metric-label">超额收益</div>
        <div class="metric-value">{{ formatPercent(summary?.active_return) }}</div>
        <div class="metric-sub">信息比率：{{ formatNumber(summary?.information_ratio) }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">Allocation Effect</div>
        <div class="metric-value">{{ formatPercent(summary?.allocation_effect) }}</div>
        <div class="metric-sub">Selection Effect：{{ formatPercent(summary?.selection_effect) }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">Alpha</div>
        <div class="metric-value">{{ formatPercent(summary?.alpha) }}</div>
        <div class="metric-sub">Beta：{{ formatNumber(summary?.beta) }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">跟踪误差</div>
        <div class="metric-value">{{ formatPercent(summary?.tracking_error) }}</div>
        <div class="metric-sub">Interaction：{{ formatPercent(summary?.interaction_effect) }}</div>
      </div>
    </div>

    <div class="allocation-selection">
      <div class="section-title">贡献拆解</div>
      <div class="contribution-bars">
        <div v-for="item in allocationSelectionData" :key="item.label" class="contribution-item">
          <div class="contribution-header">
            <span>{{ item.label }}</span>
            <span class="value">{{ formatPercent(item.value) }}</span>
          </div>
          <el-progress
            :percentage="Math.min(Math.abs((item.value ?? 0) * 100), 100)"
            :text-inside="false"
            :stroke-width="12"
            :color="item.value && item.value >= 0 ? '#67C23A' : '#F56C6C'"
          />
        </div>
      </div>
    </div>
  </el-card>
</template>

<style scoped>
.pa-summary-card {
  border-radius: 12px;
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 10px;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.period-tag {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(99, 102, 241, 0.15);
  color: #6366f1;
  font-size: 12px;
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

.metric.primary {
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.12), rgba(129, 140, 248, 0.18));
}

.metric.highlight {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.12), rgba(37, 99, 235, 0.18));
}

.metric-label {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.metric-value {
  margin-top: 8px;
  font-size: 22px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}

.metric-sub {
  margin-top: 6px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.allocation-selection {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--el-border-color-lighter);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.contribution-bars {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
}

.contribution-item {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.contribution-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
}

.value {
  font-weight: 600;
  color: var(--el-text-color-primary);
}

@media (max-width: 768px) {
  .metrics-grid {
    grid-template-columns: 1fr 1fr;
  }

  .contribution-bars {
    grid-template-columns: 1fr;
  }
}
</style>
