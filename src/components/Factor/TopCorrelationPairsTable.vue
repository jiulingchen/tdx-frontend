<script setup lang="ts">
import { computed } from 'vue'
import type { TopCorrelationPair } from '@/modules/factor/composables/useFactorCorrelation'

interface Props {
  pairs: TopCorrelationPair[]
  loading: boolean
}

const props = defineProps<Props>()

// 格式化相关性
function formatCorrelation(correlation: number): string {
  return correlation.toFixed(4)
}

// 获取风险级别类型
function getRiskType(riskLevel: string): 'success' | 'warning' | 'danger' {
  switch (riskLevel) {
    case 'high':
      return 'danger'
    case 'medium':
      return 'warning'
    case 'low':
      return 'success'
    default:
      return 'info'
  }
}

// 获取风险级别文本
function getRiskText(riskLevel: string): string {
  switch (riskLevel) {
    case 'high':
      return '高'
    case 'medium':
      return '中'
    case 'low':
      return '低'
    default:
      return riskLevel
  }
}
</script>

<template>
  <el-card shadow="never" class="top-pairs-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">高相关性因子对</span>
      </div>
    </template>
    <el-table
      :data="pairs"
      stripe
      style="width: 100%"
      empty-text="暂无高相关性因子对"
      class="pairs-table"
    >
      <el-table-column prop="rank" label="排名" width="80" align="center" />
      <el-table-column prop="factor1" label="因子1" min-width="200" show-overflow-tooltip />
      <el-table-column prop="factor2" label="因子2" min-width="200" show-overflow-tooltip />
      <el-table-column prop="correlation" label="相关性" width="150" align="center" sortable>
        <template #default="{ row }">
          <el-tag :type="Math.abs(row.correlation) > 0.8 ? 'danger' : Math.abs(row.correlation) > 0.6 ? 'warning' : 'info'" size="small" effect="dark">
            {{ formatCorrelation(row.correlation) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="risk_level" label="风险级别" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getRiskType(row.risk_level)" size="small" effect="dark">
            {{ getRiskText(row.risk_level) }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.top-pairs-card {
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

.pairs-table {
  border-radius: 8px;
}
</style>

