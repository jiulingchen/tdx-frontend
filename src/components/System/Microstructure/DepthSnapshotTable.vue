<script setup lang="ts">
import type { DepthSnapshot } from '@/modules/system/composables/useMicrostructureAnalysis'

interface Props {
  depth: DepthSnapshot[]
  loading: boolean
}

defineProps<Props>()
</script>

<template>
  <el-card shadow="never" class="depth-table" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">盘口深度</span>
      </div>
    </template>

    <el-table :data="depth" stripe style="width: 100%" empty-text="暂无盘口数据">
      <el-table-column prop="price" label="价格" width="140" align="center">
        <template #default="{ row }">
          {{ row.price.toFixed(2) }}
        </template>
      </el-table-column>
      <el-table-column prop="bidVolume" label="买量" width="140" align="center">
        <template #default="{ row }">
          <el-tag type="success" size="small">{{ row.bidVolume ? row.bidVolume.toLocaleString('zh-CN') : '-' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="askVolume" label="卖量" width="140" align="center">
        <template #default="{ row }">
          <el-tag type="danger" size="small">{{ row.askVolume ? row.askVolume.toLocaleString('zh-CN') : '-' }}</el-tag>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.depth-table {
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
