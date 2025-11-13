<script setup lang="ts">
import { computed } from 'vue'
import type { CollinearityDiagnostic } from '@/modules/factor/composables/useFactorCorrelation'

interface Props {
  diagnostics: CollinearityDiagnostic[]
  loading: boolean
}

const props = defineProps<Props>()

// 格式化数值
function formatValue(value: number | undefined): string {
  if (value === undefined || value === null) return '-'
  return value.toFixed(4)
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
  <el-card shadow="never" class="collinearity-diagnostics-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">共线性诊断</span>
      </div>
    </template>
    <el-table
      :data="diagnostics"
      stripe
      style="width: 100%"
      empty-text="暂无共线性诊断数据"
      class="diagnostics-table"
    >
      <el-table-column prop="factor" label="因子名称" min-width="200" show-overflow-tooltip />
      <el-table-column prop="vif" label="VIF" width="150" align="center" sortable>
        <template #default="{ row }">
          <el-tag :type="row.vif > 10 ? 'danger' : row.vif > 5 ? 'warning' : 'success'" size="small" effect="dark">
            {{ formatValue(row.vif) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="tolerance" label="容差" width="150" align="center" sortable>
        <template #default="{ row }">
          <el-tag :type="row.tolerance < 0.1 ? 'danger' : row.tolerance < 0.2 ? 'warning' : 'success'" size="small" effect="dark">
            {{ formatValue(row.tolerance) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column v-if="diagnostics.some(d => d.condition_index !== undefined)" prop="condition_index" label="条件指数" width="150" align="center" sortable>
        <template #default="{ row }">
          <span v-if="row.condition_index !== undefined" class="condition-index">{{ formatValue(row.condition_index) }}</span>
          <span v-else class="muted">-</span>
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
.collinearity-diagnostics-card {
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

.diagnostics-table {
  border-radius: 8px;
}

.condition-index {
  color: var(--el-text-color-primary);
  font-weight: 500;
}

.muted {
  color: var(--el-text-color-placeholder);
  font-size: 13px;
}
</style>

