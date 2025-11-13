<script setup lang="ts">
import { computed } from 'vue'
import { Search, Refresh, View, TrendCharts } from '@element-plus/icons-vue'
import type { FactorQualityResult } from '@/modules/factor/composables/useFactorQuality'

interface Props {
  results: FactorQualityResult[]
  loading: boolean
  keyword: string
  page: number
  pageSize: number
  total: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:keyword', val: string): void
  (e: 'search'): void
  (e: 'refresh'): void
  (e: 'view', result: FactorQualityResult): void
  (e: 'assess', factorName: string): void
  (e: 'page-change', page: number): void
  (e: 'size-change', size: number): void
}>()

const localKeyword = computed({
  get: () => props.keyword,
  set: (v: string) => emit('update:keyword', v)
})

function handleSearch() {
  emit('search')
}

function handleRefresh() {
  emit('refresh')
}

function handleView(result: FactorQualityResult) {
  emit('view', result)
}

function handleAssess(factorName: string) {
  emit('assess', factorName)
}

function handlePageChange(page: number) {
  emit('page-change', page)
}

function handleSizeChange(size: number) {
  emit('size-change', size)
}

// 格式化得分显示
function formatScore(score: number | undefined): string {
  if (score === undefined || score === null) return '-'
  return score.toFixed(3)
}

// 获取质量得分颜色
function getQualityScoreType(score: number | undefined): 'success' | 'warning' | 'danger' | 'info' {
  if (score === undefined || score === null) return 'info'
  if (score >= 0.7) return 'success'
  if (score >= 0.5) return 'warning'
  return 'danger'
}
</script>

<template>
  <div class="factor-quality-list">
    <!-- 工具栏 -->
    <div class="toolbar">
      <el-input
        v-model="localKeyword"
        placeholder="搜索因子名称"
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

    <!-- 质量评估结果表格 -->
    <el-table
      :data="results"
      :loading="loading"
      stripe
      style="width: 100%"
      empty-text="暂无质量评估结果"
      class="quality-table"
    >
      <el-table-column prop="factor_name" label="因子名称" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="factor-name">{{ row.factor_name }}</span>
        </template>
      </el-table-column>

      <el-table-column label="IC指标" width="180">
        <template #default="{ row }">
          <div class="metric-cell">
            <div class="metric-item">
              <span class="metric-label">IC均值:</span>
              <span class="metric-value">{{ formatScore(row.ic_mean) }}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">IC IR:</span>
              <el-tag :type="row.ic_ir && row.ic_ir > 0 ? 'success' : 'info'" size="small">
                {{ formatScore(row.ic_ir) }}
              </el-tag>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="排序IC" width="150">
        <template #default="{ row }">
          <div class="metric-cell">
            <div class="metric-item">
              <span class="metric-label">均值:</span>
              <span class="metric-value">{{ formatScore(row.rank_ic_mean) }}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">IR:</span>
              <el-tag :type="row.rank_ic_ir && row.rank_ic_ir > 0 ? 'success' : 'info'" size="small">
                {{ formatScore(row.rank_ic_ir) }}
              </el-tag>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column prop="turnover" label="换手率" width="100" align="center">
        <template #default="{ row }">
          <span class="metric-value">{{ formatScore(row.turnover) }}</span>
        </template>
      </el-table-column>

      <el-table-column label="质量得分" width="200">
        <template #default="{ row }">
          <div class="score-cell">
            <div class="score-item">
              <span class="score-label">稳定性:</span>
              <el-tag :type="getQualityScoreType(row.stability_score)" size="small">
                {{ formatScore(row.stability_score) }}
              </el-tag>
            </div>
            <div class="score-item">
              <span class="score-label">前瞻性:</span>
              <el-tag :type="getQualityScoreType(row.look_ahead_score)" size="small">
                {{ formatScore(row.look_ahead_score) }}
              </el-tag>
            </div>
            <div class="score-item">
              <span class="score-label">综合:</span>
              <el-tag :type="getQualityScoreType(row.quality_score)" size="small" effect="dark">
                {{ formatScore(row.quality_score) }}
              </el-tag>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <div class="action-buttons">
            <el-button
              type="primary"
              link
              size="small"
              :icon="View"
              @click="handleView(row)"
            >
              查看详情
            </el-button>
            <el-button
              type="success"
              link
              size="small"
              :icon="TrendCharts"
              @click="handleAssess(row.factor_name)"
            >
              重新评估
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div v-if="total > 0" class="pagination">
      <el-pagination
        :current-page="page"
        :page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<style scoped>
.factor-quality-list {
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

.search-input {
  flex: 1;
  min-width: 300px;
  max-width: 400px;
}

.quality-table {
  border-radius: 8px;
}

.factor-name {
  font-weight: 600;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.metric-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.metric-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}

.metric-label {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.metric-value {
  color: var(--el-text-color-primary);
  font-weight: 500;
  font-size: 12px;
}

.score-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.score-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.score-label {
  color: var(--el-text-color-secondary);
  font-size: 12px;
  min-width: 50px;
}

.action-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .search-input {
    max-width: 100%;
  }

  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }

  .pagination {
    justify-content: center;
  }
}
</style>


