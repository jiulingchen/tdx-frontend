<script setup lang="ts">
import type { ModelPerformance } from '@/modules/system/composables/useFactorForecast'

interface Props {
  models: ModelPerformance[]
  loading: boolean
}

defineProps<Props>()
</script>

<template>
  <el-card shadow="never" class="model-table" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">模型评估</span>
      </div>
    </template>

    <el-table :data="models" stripe style="width: 100%" empty-text="暂无模型数据">
      <el-table-column prop="model" label="模型" min-width="200" show-overflow-tooltip />
      <el-table-column prop="rmse" label="RMSE" width="120" align="center" sortable>
        <template #default="{ row }">{{ row.rmse.toFixed(3) }}</template>
      </el-table-column>
      <el-table-column prop="mae" label="MAE" width="120" align="center" sortable>
        <template #default="{ row }">{{ row.mae.toFixed(3) }}</template>
      </el-table-column>
      <el-table-column prop="mape" label="MAPE" width="140" align="center" sortable>
        <template #default="{ row }">{{ row.mape.toFixed(1) }}%</template>
      </el-table-column>
      <el-table-column prop="directional" label="方向准确率" width="160" align="center">
        <template #default="{ row }">
          <el-progress :percentage="Math.round(row.directional * 100)" :stroke-width="6" />
        </template>
      </el-table-column>
      <el-table-column prop="lastTrained" label="最近训练" width="200" align="center">
        <template #default="{ row }">
          {{ new Date(row.lastTrained).toLocaleString('zh-CN') }}
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style scoped>
.model-table {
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
