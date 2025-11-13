<script setup lang="ts">
import type { ScenarioResult } from '@/modules/risk/composables/useFactorRiskParity'

interface Props {
  scenarios: ScenarioResult[]
  loading: boolean
}

const props = defineProps<Props>()

function formatPercent(value: number | undefined) {
  if (value === undefined || value === null) return '-'
  return (value * 100).toFixed(2) + '%'
}
</script>

<template>
  <el-card shadow="never" class="scenario-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">情景分析</span>
      </div>
    </template>

    <el-table
      :data="scenarios"
      stripe
      style="width: 100%"
      empty-text="暂无情景分析数据"
    >
      <el-table-column prop="scenario" label="情景" min-width="180" show-overflow-tooltip />
      <el-table-column prop="portfolio_return" label="组合收益" width="140" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.portfolio_return) }}
        </template>
      </el-table-column>
      <el-table-column prop="benchmark_return" label="基准收益" width="140" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.benchmark_return) }}
        </template>
      </el-table-column>
      <el-table-column prop="max_drawdown" label="最大回撤" width="140" align="center">
        <template #default="{ row }">
          <el-tag :type="row.max_drawdown <= -0.05 ? 'danger' : 'warning'" size="small" effect="dark">
            {{ formatPercent(row.max_drawdown) }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.scenario-card {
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
