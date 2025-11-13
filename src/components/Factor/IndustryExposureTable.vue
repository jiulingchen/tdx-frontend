<script setup lang="ts">
import { defineProps } from 'vue'
import type { IndustryExposure } from '@/modules/factor/composables/useFactorRiskControl'

interface Props {
  exposures: IndustryExposure[]
  loading?: boolean
}

const props = defineProps<Props>()

// 格式化百分比
function formatPercent(value: number | undefined): string {
  if (value === undefined || value === null) return '-'
  return (value * 100).toFixed(2) + '%'
}

// 获取暴露类型
function getExposureType(exposure: number | undefined): 'success' | 'warning' | 'danger' | 'info' {
  if (exposure === undefined || exposure === null) return 'info'
  const abs = Math.abs(exposure)
  if (abs > 0.3) return 'danger'
  if (abs > 0.2) return 'warning'
  return 'success'
}
</script>

<template>
  <el-card shadow="never" class="industry-exposure-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">行业暴露</span>
      </div>
    </template>
    <el-table
      :data="exposures"
      stripe
      style="width: 100%"
      empty-text="暂无行业暴露数据"
      class="industry-table"
    >
      <el-table-column prop="industry" label="行业" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <div class="industry-cell">
            <span class="industry-name">{{ row.industry }}</span>
            <el-tag
              v-if="row.neutralized"
              type="success"
              size="small"
              effect="plain"
              class="neutralized-tag"
            >
              已中性化
            </el-tag>
          </div>
        </template>
      </el-table-column>

      <el-table-column prop="exposure" label="暴露度" width="150" align="center">
        <template #default="{ row }">
          <el-tag :type="getExposureType(row.exposure)" size="small" effect="dark">
            {{ row.exposure.toFixed(4) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="exposure_pct" label="暴露度(%)" width="150" align="center">
        <template #default="{ row }">
          <span class="exposure-pct">{{ formatPercent(row.exposure_pct) }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="risk_contribution" label="风险贡献" width="150" align="center">
        <template #default="{ row }">
          <span class="risk-contribution">{{ formatPercent(row.risk_contribution) }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="neutralized" label="中性化状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag
            :type="row.neutralized ? 'success' : 'info'"
            size="small"
            effect="dark"
          >
            {{ row.neutralized ? '已中性化' : '未中性化' }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.industry-exposure-card {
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

.industry-table {
  border-radius: 8px;
}

.industry-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.industry-name {
  font-weight: 500;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.neutralized-tag {
  font-size: 11px;
}

.exposure-pct {
  color: var(--el-text-color-primary);
  font-weight: 500;
}

.risk-contribution {
  color: var(--el-text-color-regular);
  font-size: 13px;
}
</style>


