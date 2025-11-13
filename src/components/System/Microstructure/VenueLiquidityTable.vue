<script setup lang="ts">
import type { VenueLiquidity } from '@/modules/system/composables/useMicrostructureAnalysis'

interface Props {
  venues: VenueLiquidity[]
  loading: boolean
}

defineProps<Props>()
</script>

<template>
  <el-card shadow="never" class="venue-table" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">市场流动性对比</span>
      </div>
    </template>

    <el-table :data="venues" stripe style="width: 100%" empty-text="暂无市场数据">
      <el-table-column prop="venue" label="市场" min-width="220" show-overflow-tooltip />
      <el-table-column prop="spreadBps" label="价差 (bps)" width="140" align="center">
        <template #default="{ row }">
          {{ row.spreadBps.toFixed(1) }}
        </template>
      </el-table-column>
      <el-table-column prop="depth" label="十档深度" width="160" align="center">
        <template #default="{ row }">
          {{ row.depth.toLocaleString('zh-CN') }}
        </template>
      </el-table-column>
      <el-table-column prop="turnover" label="换手率 (%)" width="160" align="center">
        <template #default="{ row }">
          {{ row.turnover.toFixed(1) }}%
        </template>
      </el-table-column>
      <el-table-column prop="score" label="流动性评分" width="160" align="center">
        <template #default="{ row }">
          <el-progress :percentage="row.score" :stroke-width="6" />
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.venue-table {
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
</style>
