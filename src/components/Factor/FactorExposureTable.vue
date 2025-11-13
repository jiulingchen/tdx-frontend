<script setup lang="ts">
import { computed } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import type { FactorExposure } from '@/modules/factor/composables/useFactorRiskControl'

interface Props {
  exposures: FactorExposure[]
  loading: boolean
  keyword: string
  selectedFactor: string
  factors: Array<{ name: string }>
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:keyword', val: string): void
  (e: 'update:selectedFactor', val: string): void
  (e: 'search'): void
  (e: 'refresh'): void
}>()

const localKeyword = computed({
  get: () => props.keyword,
  set: (v: string) => emit('update:keyword', v)
})

const localSelectedFactor = computed({
  get: () => props.selectedFactor,
  set: (v: string) => emit('update:selectedFactor', v)
})

function handleSearch() {
  emit('search')
}

function handleRefresh() {
  emit('refresh')
}

function handleFactorChange() {
  emit('update:selectedFactor', localSelectedFactor.value)
}

// 格式化百分比
function formatPercent(value: number | undefined): string {
  if (value === undefined || value === null) return '-'
  return (value * 100).toFixed(2) + '%'
}

// 格式化数值
function formatValue(value: number | undefined): string {
  if (value === undefined || value === null) return '-'
  return value.toFixed(4)
}

// 获取暴露类型
function getExposureType(exposure: number | undefined): 'success' | 'warning' | 'danger' | 'info' {
  if (exposure === undefined || exposure === null) return 'info'
  const abs = Math.abs(exposure)
  if (abs > 0.5) return 'danger'
  if (abs > 0.3) return 'warning'
  return 'success'
}
</script>

<template>
  <div class="factor-exposure-table">
    <!-- 工具栏 -->
    <div class="toolbar">
      <el-select
        v-model="localSelectedFactor"
        placeholder="选择因子"
        clearable
        class="factor-select"
        @change="handleFactorChange"
      >
        <el-option
          v-for="factor in factors"
          :key="factor.name"
          :label="factor.name"
          :value="factor.name"
        />
      </el-select>

      <el-input
        v-model="localKeyword"
        placeholder="搜索因子名称或风格"
        clearable
        class="search-input"
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>

      <el-button
        type="primary"
        :loading="loading"
        :icon="Refresh"
        @click="handleRefresh"
      >
        刷新
      </el-button>
    </div>

    <!-- 暴露数据表格 -->
    <el-table
      :data="exposures"
      :loading="loading"
      stripe
      style="width: 100%"
      empty-text="暂无暴露数据"
      class="exposure-table"
    >
      <el-table-column prop="factor_name" label="因子名称" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="factor-name">{{ row.factor_name }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="exposure" label="暴露度" width="150" align="center">
        <template #default="{ row }">
          <el-tag :type="getExposureType(row.exposure)" size="small" effect="dark">
            {{ formatValue(row.exposure) }}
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

      <el-table-column label="风格归因" min-width="300">
        <template #default="{ row }">
          <div v-if="row.style_attribution && row.style_attribution.length > 0" class="style-attribution">
            <el-tag
              v-for="style in row.style_attribution"
              :key="style.style"
              size="small"
              effect="plain"
              class="style-tag"
            >
              {{ style.style }}: {{ formatPercent(style.exposure) }}
            </el-tag>
          </div>
          <span v-else class="muted">-</span>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<style scoped>
.factor-exposure-table {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.toolbar {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.factor-select {
  width: 200px;
}

.search-input {
  flex: 1;
  min-width: 300px;
  max-width: 400px;
}

.exposure-table {
  border-radius: 8px;
}

.factor-name {
  font-weight: 600;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.exposure-pct {
  color: var(--el-text-color-primary);
  font-weight: 500;
}

.risk-contribution {
  color: var(--el-text-color-regular);
  font-size: 13px;
}

.style-attribution {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.style-tag {
  font-size: 11px;
}

.muted {
  color: var(--el-text-color-placeholder);
  font-size: 13px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .factor-select,
  .search-input {
    width: 100%;
    max-width: 100%;
  }
}
</style>

