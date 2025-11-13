<script setup lang="ts">
import type { AttributionTimelinePoint } from '@/modules/risk/composables/usePerformanceAttribution'

interface Props {
  timeline: AttributionTimelinePoint[]
  loading: boolean
}

const props = defineProps<Props>()

function formatPercent(value: number | undefined) {
  if (value === undefined || value === null) return '-'
  return (value * 100).toFixed(2) + '%'
}
</script>

<template>
  <el-card shadow="never" class="timeline-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">时间序列归因</span>
      </div>
    </template>

    <el-table
      :data="timeline"
      stripe
      style="width: 100%"
      empty-text="暂无时间序列数据"
      class="timeline-table"
    >
      <el-table-column prop="date" label="日期" width="140" align="center" />
      <el-table-column prop="portfolio_return" label="组合收益" width="160" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.portfolio_return) }}
        </template>
      </el-table-column>
      <el-table-column prop="benchmark_return" label="基准收益" width="160" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.benchmark_return) }}
        </template>
      </el-table-column>
      <el-table-column prop="active_return" label="超额收益" width="160" align="center">
        <template #default="{ row }">
          <el-tag :type="row.active_return >= 0 ? 'success' : 'danger'" size="small" effect="dark">
            {{ formatPercent(row.active_return) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column v-if="timeline.some(item => item.cumulative_active !== undefined)" prop="cumulative_active" label="累计超额" width="160" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.cumulative_active) }}
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.timeline-card {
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
