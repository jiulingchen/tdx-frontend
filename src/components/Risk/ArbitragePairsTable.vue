<script setup lang="ts">
import type { ArbitragePair } from '@/modules/risk/composables/useCrossMarketArbitrage'

interface Props {
  pairs: ArbitragePair[]
  loading: boolean
}

const props = defineProps<Props>()

function formatPercent(value: number | undefined) {
  if (value === undefined || value === null) return '-'
  return (value * 100).toFixed(2) + '%'
}
</script>

<template>
  <el-card shadow="never" class="pairs-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">套利配对列表</span>
      </div>
    </template>

    <el-table
      :data="pairs"
      stripe
      style="width: 100%"
      empty-text="暂无套利配对"
    >
      <el-table-column prop="pair_name" label="配对" min-width="200" show-overflow-tooltip />
      <el-table-column prop="market_a" label="市场A" width="100" align="center" />
      <el-table-column prop="market_b" label="市场B" width="100" align="center" />
      <el-table-column prop="spread_zscore" label="当前Z分数" width="140" align="center" sortable>
        <template #default="{ row }">
          <el-tag :type="Math.abs(row.spread_zscore) >= row.entry_z ? 'danger' : 'info'" size="small" effect="dark">
            {{ row.spread_zscore.toFixed(2) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="correlation" label="相关性" width="120" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.correlation) }}
        </template>
      </el-table-column>
      <el-table-column prop="half_life" label="半衰期(天)" width="140" align="center">
        <template #default="{ row }">
          {{ row.half_life.toFixed(1) }}
        </template>
      </el-table-column>
      <el-table-column prop="pnl_30d" label="近30日收益" width="140" align="center">
        <template #default="{ row }">
          <span :class="{ positive: row.pnl_30d >= 0, negative: row.pnl_30d < 0 }">{{ formatPercent(row.pnl_30d) }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag
            :type="row.status === 'active' ? 'success' : row.status === 'watch' ? 'warning' : 'info'"
            size="small"
            effect="dark"
          >
            {{ row.status === 'active' ? '持仓中' : row.status === 'watch' ? '观察' : '已平仓' }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.pairs-card {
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

.positive {
  color: #67c23a;
  font-weight: 600;
}

.negative {
  color: #f56c6c;
  font-weight: 600;
}
</style>
