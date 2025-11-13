<script setup lang="ts">
import type { AttributionItem } from '@/modules/risk/composables/usePerformanceAttribution'

interface Props {
  title: string
  items: AttributionItem[]
  loading: boolean
  showAllocation?: boolean
  showWeights?: boolean
}

const props = defineProps<Props>()

function formatPercent(value: number | undefined) {
  if (value === undefined || value === null) return '-'
  return (value * 100).toFixed(2) + '%'
}
</script>

<template>
  <el-card shadow="never" class="attribution-table-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">{{ title }}</span>
      </div>
    </template>

    <el-table
      :data="items"
      stripe
      style="width: 100%"
      empty-text="暂无数据"
      class="attribution-table"
    >
      <el-table-column prop="name" label="名称" min-width="200" show-overflow-tooltip />
      <el-table-column prop="contribution" label="贡献" width="140" align="center" sortable>
        <template #default="{ row }">
          <el-tag :type="row.contribution >= 0 ? 'success' : 'danger'" effect="dark" size="small">
            {{ formatPercent(row.contribution) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column v-if="showAllocation" prop="allocation" label="配置效应" width="140" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.allocation) }}
        </template>
      </el-table-column>

      <el-table-column v-if="showAllocation" prop="selection" label="选股效应" width="140" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.selection) }}
        </template>
      </el-table-column>

      <el-table-column v-if="showAllocation" prop="interaction" label="交互效应" width="140" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.interaction) }}
        </template>
      </el-table-column>

      <el-table-column v-if="showWeights" prop="weight" label="组合权重" width="140" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.weight) }}
        </template>
      </el-table-column>

      <el-table-column v-if="showWeights" prop="benchmark_weight" label="基准权重" width="140" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.benchmark_weight) }}
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.attribution-table-card {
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
