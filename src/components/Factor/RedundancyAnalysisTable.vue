<script setup lang="ts">
import { computed } from 'vue'
import type { RedundancyAnalysis } from '@/modules/factor/composables/useFactorCorrelation'

interface Props {
  analysis: RedundancyAnalysis[]
  loading: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'view-details', analysis: RedundancyAnalysis): void
}>()

// 格式化数值
function formatValue(value: number | undefined): string {
  if (value === undefined || value === null) return '-'
  return value.toFixed(4)
}

// 格式化百分比
function formatPercent(value: number | undefined): string {
  if (value === undefined || value === null) return '-'
  return (value * 100).toFixed(2) + '%'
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
  <el-card shadow="never" class="redundancy-analysis-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">冗余度分析</span>
      </div>
    </template>
    <el-table
      :data="analysis"
      stripe
      style="width: 100%"
      empty-text="暂无冗余度分析数据"
      class="analysis-table"
    >
      <el-table-column prop="factor" label="因子名称" min-width="200" show-overflow-tooltip />
      <el-table-column prop="redundancy_score" label="冗余度得分" width="150" align="center" sortable>
        <template #default="{ row }">
          <el-tag :type="row.redundancy_score > 0.7 ? 'danger' : row.redundancy_score > 0.5 ? 'warning' : 'success'" size="small" effect="dark">
            {{ formatValue(row.redundancy_score) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="redundant_factors" label="冗余因子数量" width="150" align="center">
        <template #default="{ row }">
          <el-tag type="info" size="small">{{ row.redundant_factors.length }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="risk_level" label="风险级别" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getRiskType(row.risk_level)" size="small" effect="dark">
            {{ getRiskText(row.risk_level) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="100" align="center">
        <template #default="{ row }">
          <el-button
            type="primary"
            link
            size="small"
            @click="emit('view-details', row)"
          >
            查看详情
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.redundancy-analysis-card {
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

.analysis-table {
  border-radius: 8px;
}
</style>

