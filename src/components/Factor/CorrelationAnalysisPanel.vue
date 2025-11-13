<script setup lang="ts">
import { ref, computed } from 'vue'
import { Search, Refresh, DataAnalysis, TrendCharts, Connection, Warning } from '@element-plus/icons-vue'
import type { Factor } from '@/modules/factor/types/factorModelTypes'

interface Props {
  factors: Factor[]
  loading: boolean
  selectedFactors: string[]
  analysisMethod: 'pearson' | 'spearman' | 'kendall'
  startDate: string
  endDate: string
  windowSize: number
  minCorrelation: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:selectedFactors', val: string[]): void
  (e: 'update:analysisMethod', val: 'pearson' | 'spearman' | 'kendall'): void
  (e: 'update:startDate', val: string): void
  (e: 'update:endDate', val: string): void
  (e: 'update:windowSize', val: number): void
  (e: 'update:minCorrelation', val: number): void
  (e: 'calculate-matrix'): void
  (e: 'calculate-rolling'): void
  (e: 'get-top-pairs'): void
  (e: 'diagnose-collinearity'): void
  (e: 'analyze-redundancy'): void
}>()

const localSelectedFactors = computed({
  get: () => props.selectedFactors,
  set: (v: string[]) => emit('update:selectedFactors', v)
})

const localAnalysisMethod = computed({
  get: () => props.analysisMethod,
  set: (v: 'pearson' | 'spearman' | 'kendall') => emit('update:analysisMethod', v)
})

const localStartDate = computed({
  get: () => props.startDate,
  set: (v: string) => emit('update:startDate', v)
})

const localEndDate = computed({
  get: () => props.endDate,
  set: (v: string) => emit('update:endDate', v)
})

const localWindowSize = computed({
  get: () => props.windowSize,
  set: (v: number) => emit('update:windowSize', v)
})

const localMinCorrelation = computed({
  get: () => props.minCorrelation,
  set: (v: number) => emit('update:minCorrelation', v)
})

// 因子选项
const factorOptions = computed(() => {
  return props.factors.map(f => ({
    label: f.name,
    value: f.name
  }))
})

function handleCalculateMatrix() {
  if (localSelectedFactors.value.length < 2) {
    return
  }
  emit('calculate-matrix')
}

function handleCalculateRolling() {
  if (localSelectedFactors.value.length < 2) {
    return
  }
  emit('calculate-rolling')
}

function handleGetTopPairs() {
  if (localSelectedFactors.value.length < 2) {
    return
  }
  emit('get-top-pairs')
}

function handleDiagnoseCollinearity() {
  if (localSelectedFactors.value.length < 2) {
    return
  }
  emit('diagnose-collinearity')
}

function handleAnalyzeRedundancy() {
  if (localSelectedFactors.value.length < 2) {
    return
  }
  emit('analyze-redundancy')
}
</script>

<template>
  <el-card shadow="never" class="correlation-analysis-panel" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">相关性分析配置</span>
      </div>
    </template>
    <div class="analysis-form">
      <el-form label-width="120px" label-position="right">
        <el-form-item label="选择因子">
          <el-select
            v-model="localSelectedFactors"
            placeholder="请选择因子（至少2个）"
            multiple
            filterable
            style="width: 100%"
          >
            <el-option
              v-for="option in factorOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
          <div class="form-tip">已选择 {{ localSelectedFactors.length }} 个因子</div>
        </el-form-item>

        <el-form-item label="分析方法">
          <el-select v-model="localAnalysisMethod" style="width: 100%">
            <el-option label="Pearson" value="pearson" />
            <el-option label="Spearman" value="spearman" />
            <el-option label="Kendall" value="kendall" />
          </el-select>
        </el-form-item>

        <el-form-item label="开始日期">
          <el-date-picker
            v-model="localStartDate"
            type="date"
            placeholder="选择开始日期（可选）"
            style="width: 100%"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="结束日期">
          <el-date-picker
            v-model="localEndDate"
            type="date"
            placeholder="选择结束日期（可选）"
            style="width: 100%"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="滚动窗口">
          <el-input-number
            v-model="localWindowSize"
            :min="10"
            :max="252"
            style="width: 100%"
          />
          <div class="form-tip">用于滚动相关性分析（交易日）</div>
        </el-form-item>

        <el-form-item label="最小相关性">
          <el-input-number
            v-model="localMinCorrelation"
            :min="0"
            :max="1"
            :step="0.1"
            style="width: 100%"
          />
          <div class="form-tip">用于筛选高相关性因子对</div>
        </el-form-item>
      </el-form>

      <el-divider />

      <div class="action-buttons">
        <el-button
          type="primary"
          :icon="DataAnalysis"
          :disabled="localSelectedFactors.length < 2"
          @click="handleCalculateMatrix"
        >
          计算相关性矩阵
        </el-button>
        <el-button
          type="success"
          :icon="TrendCharts"
          :disabled="localSelectedFactors.length < 2"
          @click="handleCalculateRolling"
        >
          计算滚动相关性
        </el-button>
        <el-button
          type="warning"
          :icon="Connection"
          :disabled="localSelectedFactors.length < 2"
          @click="handleGetTopPairs"
        >
          高相关性因子对
        </el-button>
        <el-button
          type="danger"
          :icon="Warning"
          :disabled="localSelectedFactors.length < 2"
          @click="handleDiagnoseCollinearity"
        >
          共线性诊断
        </el-button>
        <el-button
          type="info"
          :icon="Refresh"
          :disabled="localSelectedFactors.length < 2"
          @click="handleAnalyzeRedundancy"
        >
          冗余度分析
        </el-button>
      </div>
    </div>
  </el-card>
</template>

<style scoped>
.correlation-analysis-panel {
  border-radius: 8px;
  margin-bottom: 24px;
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

.analysis-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-tip {
  margin-top: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  line-height: 1.5;
}

.action-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .action-buttons {
    flex-direction: column;
  }

  .action-buttons .el-button {
    width: 100%;
  }
}
</style>

