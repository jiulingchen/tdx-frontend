<script setup lang="ts">
import type { MicrostructureSummary } from '@/modules/system/composables/useMicrostructureAnalysis'

interface Props {
  summary: MicrostructureSummary | null
  lastUpdated?: string
  imbalanceText: string
  error?: string | null
}

defineProps<Props>()
</script>

<template>
  <el-card shadow="never" class="micro-summary">
    <template #header>
      <div class="card-header">
        <span class="card-title">微观结构概览</span>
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
            <div class="label">流动性评分</div>
            <div class="value">{{ summary?.liquidityScore ?? 0 }}</div>
            <div class="sub">价差 {{ (summary?.spreadBps ?? 0).toFixed(1) }} bps</div>
          </div>
          <div class="metric">
            <div class="label">十档深度</div>
            <div class="value">{{ (summary?.depth10Levels ?? 0).toLocaleString('zh-CN') }}</div>
            <div class="sub">合计买卖盘量</div>
          </div>
          <div class="metric">
            <div class="label">执行冲击</div>
            <div class="value">{{ (summary?.avgImpactBps ?? 0).toFixed(1) }} bps</div>
            <el-progress :percentage="Math.min(100, Math.round((summary?.avgImpactBps ?? 0) * 6))" :stroke-width="6" status="warning" />
          </div>
          <div class="metric">
            <div class="label">订单倾向</div>
            <div class="value">{{ imbalanceText }}</div>
            <div class="sub">不平衡度 {{ ((summary?.orderImbalance ?? 0) * 100).toFixed(1) }}%</div>
          </div>
          <div class="metric">
            <div class="label">短期波动</div>
            <div class="value">{{ (summary?.volatility ?? 0).toFixed(2) }}%</div>
            <div class="sub">相对基准波动</div>
          </div>
        </div>
      </template>
    </el-skeleton>
  </el-card>
</template>

<style scoped>
.micro-summary {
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

.metric.highlight {
  background: linear-gradient(135deg, rgba(33, 150, 243, 0.18), rgba(0, 188, 212, 0.2));
  border-color: rgba(0, 188, 212, 0.35);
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
