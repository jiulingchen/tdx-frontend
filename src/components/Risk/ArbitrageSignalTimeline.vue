<script setup lang="ts">
import type { ArbitrageSignalPoint } from '@/modules/risk/composables/useCrossMarketArbitrage'

interface Props {
  signals: ArbitrageSignalPoint[]
  loading: boolean
}

const props = defineProps<Props>()

function formatPercent(value: number | undefined) {
  if (value === undefined || value === null) return '-'
  return (value * 100).toFixed(2) + '%'
}
</script>

<template>
  <el-card shadow="never" class="signal-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">信号时间序列</span>
      </div>
    </template>

    <el-table
      :data="signals"
      stripe
      style="width: 100%"
      empty-text="暂无信号数据"
    >
      <el-table-column prop="timestamp" label="时间" width="180" align="center">
        <template #default="{ row }">
          {{ new Date(row.timestamp).toLocaleString('zh-CN') }}
        </template>
      </el-table-column>
      <el-table-column prop="pair_name" label="配对" min-width="200" show-overflow-tooltip />
      <el-table-column prop="zscore" label="Z分数" width="120" align="center">
        <template #default="{ row }">
          {{ row.zscore.toFixed(2) }}
        </template>
      </el-table-column>
      <el-table-column prop="signal" label="信号" width="120" align="center">
        <template #default="{ row }">
          <el-tag
            :type="row.signal === 'enter' ? 'success' : row.signal === 'exit' ? 'info' : 'warning'"
            size="small"
            effect="dark"
          >
            {{ row.signal === 'enter' ? '开仓' : row.signal === 'exit' ? '平仓' : '持有' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="spread" label="价差" width="120" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.spread) }}
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.signal-card {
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
