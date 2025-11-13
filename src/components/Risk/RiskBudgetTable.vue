<script setup lang="ts">
import type { RiskBudgetItem } from '@/modules/risk/composables/useFactorRiskParity'

interface Props {
  items: RiskBudgetItem[]
  loading: boolean
  totalRiskContribution: number
}

const props = defineProps<Props>()

function formatPercent(value: number | undefined) {
  if (value === undefined || value === null) return '-'
  return (value * 100).toFixed(2) + '%'
}
</script>

<template>
  <el-card shadow="never" class="risk-budget-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">风险预算分布</span>
        <span class="total-risk">总风险贡献：{{ formatPercent(totalRiskContribution) }}</span>
      </div>
    </template>

    <el-table
      :data="items"
      stripe
      style="width: 100%"
      empty-text="暂无风险预算数据"
      class="risk-budget-table"
    >
      <el-table-column prop="factor_name" label="因子名称" min-width="200" show-overflow-tooltip />
      <el-table-column prop="weight" label="组合权重" width="150" align="center" sortable>
        <template #default="{ row }">
          {{ formatPercent(row.weight) }}
        </template>
      </el-table-column>
      <el-table-column prop="risk_contribution" label="风险贡献" width="150" align="center" sortable>
        <template #default="{ row }">
          <el-tag :type="row.risk_contribution >= 0 ? 'success' : 'danger'" size="small" effect="dark">
            {{ formatPercent(row.risk_contribution) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="marginal_risk" label="边际风险" width="150" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.marginal_risk) }}
        </template>
      </el-table-column>
      <el-table-column prop="budget_ratio" label="预算占比" width="150" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.budget_ratio) }}
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.risk-budget-card {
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

.total-risk {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>
