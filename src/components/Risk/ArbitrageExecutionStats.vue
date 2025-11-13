<script setup lang="ts">
import type { ExecutionStat } from '@/modules/risk/composables/useCrossMarketArbitrage'

interface Props {
  stats: ExecutionStat[]
  loading: boolean
}

const props = defineProps<Props>()

function formatPercent(value: number | undefined) {
  if (value === undefined || value === null) return '-'
  return (value * 100).toFixed(2) + '%'
}
</script>

<template>
  <el-card shadow="never" class="execution-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">执行表现</span>
      </div>
    </template>

    <el-table
      :data="stats"
      stripe
      style="width: 100%"
      empty-text="暂无执行数据"
    >
      <el-table-column prop="venue" label="交易场所" min-width="160" show-overflow-tooltip />
      <el-table-column prop="fill_rate" label="成交率" width="140" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.fill_rate) }}
        </template>
      </el-table-column>
      <el-table-column prop="avg_slippage" label="平均滑点" width="140" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.avg_slippage) }}
        </template>
      </el-table-column>
      <el-table-column prop="order_count" label="订单数" width="120" align="center" />
      <el-table-column prop="notional" label="名义金额" width="160" align="center">
        <template #default="{ row }">
          ¥{{ (row.notional / 1_000_000).toFixed(2) }}M
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.execution-card {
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
