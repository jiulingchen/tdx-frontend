<script setup lang="ts">
import type { RiskContributionTimelinePoint } from '@/modules/risk/composables/useFactorRiskParity'

interface Props {
  timeline: RiskContributionTimelinePoint[]
  loading: boolean
}

const props = defineProps<Props>()

function formatPercent(value: number | undefined) {
  if (value === undefined || value === null) return '-'
  return (value * 100).toFixed(2) + '%'
}
</script>

<template>
  <el-card shadow="never" class="risk-timeline-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">风险贡献时间序列</span>
      </div>
    </template>

    <el-table
      :data="timeline"
      stripe
      style="width: 100%"
      empty-text="暂无时间序列数据"
    >
      <el-table-column prop="date" label="日期" width="140" align="center" />
      <el-table-column prop="cumulative_return" label="累计收益" width="160" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.cumulative_return) }}
        </template>
      </el-table-column>
      <el-table-column prop="portfolio_volatility" label="组合波动率" width="160" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.portfolio_volatility) }}
        </template>
      </el-table-column>
      <el-table-column prop="diversification_ratio" label="多元化倍数" width="160" align="center">
        <template #default="{ row }">
          {{ (row.diversification_ratio ?? 0).toFixed(2) }}
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.risk-timeline-card {
  border-radius: 12px;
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
</style>
