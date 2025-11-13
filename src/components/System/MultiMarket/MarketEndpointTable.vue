<script setup lang="ts">
import type { MarketEndpoint } from '@/modules/system/composables/useMultiMarketAdapter'

interface Props {
  markets: MarketEndpoint[]
  loading: boolean
}

defineProps<Props>()

function formatPercent(value: number) {
  return (value * 100).toFixed(1) + '%'
}
</script>

<template>
  <el-card shadow="never" class="market-table" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">市场接入表格</span>
      </div>
    </template>

    <el-table :data="markets" stripe style="width: 100%" empty-text="暂无市场">
      <el-table-column prop="market" label="市场" min-width="200" show-overflow-tooltip />
      <el-table-column prop="region" label="区域" width="120" align="center" />
      <el-table-column prop="status" label="状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 'online' ? 'success' : row.status === 'degraded' ? 'warning' : 'danger'" size="small">
            {{ row.status === 'online' ? '在线' : row.status === 'degraded' ? '性能下降' : '离线' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="latencyMs" label="延迟 (ms)" width="140" align="center" sortable />
      <el-table-column prop="throughput" label="吞吐 (条/秒)" width="160" align="center" sortable>
        <template #default="{ row }">
          {{ row.throughput.toLocaleString('zh-CN') }}
        </template>
      </el-table-column>
      <el-table-column prop="coverage" label="覆盖率" width="140" align="center">
        <template #default="{ row }">
          {{ formatPercent(row.coverage) }}
        </template>
      </el-table-column>
      <el-table-column prop="lastSync" label="最近同步" width="180" align="center">
        <template #default="{ row }">
          {{ new Date(row.lastSync).toLocaleString('zh-CN') }}
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.market-table {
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
