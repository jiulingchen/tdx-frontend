<script setup lang="ts">
import { computed } from 'vue'
import type { FactorCorrelation } from '@/modules/factor/composables/useFactorCorrelation'

interface Props {
  correlations: FactorCorrelation[]
  loading?: boolean
}

const props = defineProps<Props>()

// 构建矩阵数据
const matrixData = computed(() => {
  const factors = new Set<string>()
  props.correlations.forEach(c => {
    factors.add(c.factor1)
    factors.add(c.factor2)
  })
  const factorList = Array.from(factors)
  
  const matrix: Record<string, Record<string, number>> = {}
  factorList.forEach(f => {
    matrix[f] = {}
    factorList.forEach(f2 => {
      if (f === f2) {
        matrix[f][f2] = 1.0
      } else {
        const corr = props.correlations.find(
          c => (c.factor1 === f && c.factor2 === f2) || (c.factor1 === f2 && c.factor2 === f)
        )
        matrix[f][f2] = corr?.correlation || 0
      }
    })
  })
  
  return { factors: factorList, matrix }
})

// 获取相关性颜色
function getCorrelationColor(correlation: number): string {
  const abs = Math.abs(correlation)
  if (abs > 0.7) return '#ef4444' // 红色 - 高相关
  if (abs > 0.5) return '#f59e0b' // 橙色 - 中等相关
  if (abs > 0.3) return '#eab308' // 黄色 - 低相关
  return '#10b981' // 绿色 - 低相关
}

// 格式化相关性
function formatCorrelation(correlation: number): string {
  return correlation.toFixed(3)
}
</script>

<template>
  <el-card shadow="never" class="correlation-matrix-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">因子相关性矩阵</span>
      </div>
    </template>
    <div v-if="matrixData.factors.length > 0" class="correlation-matrix">
      <table class="matrix-table">
        <thead>
          <tr>
            <th class="header-cell"></th>
            <th
              v-for="factor in matrixData.factors"
              :key="factor"
              class="header-cell"
            >
              {{ factor }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="factor1 in matrixData.factors" :key="factor1">
            <td class="header-cell">{{ factor1 }}</td>
            <td
              v-for="factor2 in matrixData.factors"
              :key="factor2"
              class="data-cell"
              :class="{ diagonal: factor1 === factor2 }"
              :style="{
                backgroundColor: factor1 === factor2
                  ? 'transparent'
                  : getCorrelationColor(matrixData.matrix[factor1][factor2])
              }"
            >
              <span
                class="correlation-value"
                :style="{
                  color: factor1 === factor2
                    ? 'var(--el-text-color-primary)'
                    : Math.abs(matrixData.matrix[factor1][factor2]) > 0.5
                    ? 'white'
                    : 'var(--el-text-color-primary)'
                }"
              >
                {{ formatCorrelation(matrixData.matrix[factor1][factor2]) }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="legend">
        <div class="legend-item">
          <span class="legend-color" style="background: #ef4444;"></span>
          <span>高相关 (>0.7)</span>
        </div>
        <div class="legend-item">
          <span class="legend-color" style="background: #f59e0b;"></span>
          <span>中等相关 (0.5-0.7)</span>
        </div>
        <div class="legend-item">
          <span class="legend-color" style="background: #eab308;"></span>
          <span>低相关 (0.3-0.5)</span>
        </div>
        <div class="legend-item">
          <span class="legend-color" style="background: #10b981;"></span>
          <span>低相关 (<0.3)</span>
        </div>
      </div>
    </div>
    <el-empty v-else description="暂无相关性数据" />
  </el-card>
</template>

<style scoped>
.correlation-matrix-card {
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

.correlation-matrix {
  overflow-x: auto;
}

.matrix-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.header-cell {
  padding: 8px 12px;
  background: var(--el-fill-color-light);
  font-weight: 600;
  text-align: center;
  border: 1px solid var(--el-border-color-lighter);
  white-space: nowrap;
  position: sticky;
  top: 0;
  z-index: 1;
}

.data-cell {
  padding: 8px 12px;
  text-align: center;
  border: 1px solid var(--el-border-color-lighter);
  transition: opacity 0.2s;
  min-width: 80px;
}

.data-cell:hover {
  opacity: 0.8;
}

.data-cell.diagonal {
  background: var(--el-fill-color-lighter) !important;
  font-weight: 600;
}

.correlation-value {
  font-size: 12px;
  font-weight: 500;
}

.legend {
  display: flex;
  gap: 16px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--el-border-color-lighter);
  flex-wrap: wrap;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--el-text-color-regular);
}

.legend-color {
  width: 16px;
  height: 16px;
  border-radius: 3px;
  border: 1px solid var(--el-border-color);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .matrix-table {
    font-size: 11px;
  }

  .header-cell,
  .data-cell {
    padding: 6px 8px;
    min-width: 60px;
  }

  .legend {
    flex-direction: column;
    gap: 8px;
  }
}
</style>


