<script setup lang="ts">
import type { ScenarioProjection } from '@/modules/system/composables/useFactorForecast'

interface Props {
  scenarios: ScenarioProjection[]
  loading: boolean
}

defineProps<Props>()
</script>

<template>
  <el-card shadow="never" class="scenario-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">情景预测</span>
      </div>
    </template>

    <el-empty v-if="!loading && scenarios.length === 0" description="暂无情景分析" />

    <div v-else class="scenario-grid">
      <el-card
        v-for="scenario in scenarios"
        :key="scenario.scenario"
        shadow="hover"
        class="scenario-item"
      >
        <div class="scenario-header">
          <div class="name">{{ scenario.scenario }}</div>
          <el-tag :type="scenario.expectedReturn >= 0 ? 'success' : 'danger'" size="small">
            {{ (scenario.expectedReturn * 100).toFixed(1) }}%
          </el-tag>
        </div>
        <div class="meta">预测区间：{{ scenario.horizon }}</div>
        <div class="meta">置信度：{{ (scenario.confidence * 100).toFixed(0) }}%</div>
        <div class="notes" v-if="scenario.notes">{{ scenario.notes }}</div>
      </el-card>
    </div>
  </el-card>
</template>

<style scoped>
.scenario-card {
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

.scenario-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.scenario-item {
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.scenario-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.meta {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.notes {
  font-size: 13px;
  color: var(--el-text-color-regular);
  line-height: 1.5;
}
</style>
