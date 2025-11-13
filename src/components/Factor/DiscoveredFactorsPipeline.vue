<script setup lang="ts">
import { computed } from 'vue'
import { View, Star, Download } from '@element-plus/icons-vue'
import type { DiscoveredFactor } from '@/modules/factor/composables/useIntelligentDiscovery'

interface Props {
  factors: DiscoveredFactor[]
  loading: boolean
  keyword: string
  stageFilter: string
  page: number
  pageSize: number
  total: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:keyword', val: string): void
  (e: 'update:stageFilter', val: string): void
  (e: 'search'): void
  (e: 'view', factor: DiscoveredFactor): void
  (e: 'deploy', factor: DiscoveredFactor): void
  (e: 'export', factor: DiscoveredFactor): void
  (e: 'page-change', page: number): void
  (e: 'size-change', size: number): void
}>()

const localKeyword = computed({
  get: () => props.keyword,
  set: (v: string) => emit('update:keyword', v)
})

const localStageFilter = computed({
  get: () => props.stageFilter,
  set: (v: string) => emit('update:stageFilter', v)
})

function handleSearch() {
  emit('search')
}

function handleView(factor: DiscoveredFactor) {
  emit('view', factor)
}

function handleDeploy(factor: DiscoveredFactor) {
  emit('deploy', factor)
}

function handleExport(factor: DiscoveredFactor) {
  emit('export', factor)
}

function handlePageChange(page: number) {
  emit('page-change', page)
}

function handleSizeChange(size: number) {
  emit('size-change', size)
}

// 格式化数值
function formatValue(value: number | undefined): string {
  if (value === undefined || value === null) return '-'
  return value.toFixed(4)
}

// 格式化百分比
function formatPercent(value: number | undefined): string {
  if (value === undefined || value === null) return '-'
  return (value * 100).toFixed(2) + '%'
}

// 获取阶段类型
function getStageType(stage: string): 'success' | 'warning' | 'danger' | 'info' | 'primary' {
  switch (stage) {
    case 'completed':
      return 'success'
    case 'deployment':
      return 'primary'
    case 'validation':
      return 'warning'
    case 'evaluation':
      return 'info'
    case 'discovery':
      return 'info'
    case 'failed':
      return 'danger'
    default:
      return 'info'
  }
}

// 获取阶段文本
function getStageText(stage: string): string {
  const stageMap: Record<string, string> = {
    'discovery': '发现中',
    'evaluation': '评估中',
    'validation': '验证中',
    'deployment': '部署中',
    'completed': '已完成',
    'failed': '失败'
  }
  return stageMap[stage] || stage
}

// 获取验证状态类型
function getValidationType(status: string | undefined): 'success' | 'warning' | 'danger' | 'info' {
  switch (status) {
    case 'passed':
      return 'success'
    case 'failed':
      return 'danger'
    case 'pending':
      return 'warning'
    default:
      return 'info'
  }
}

// 获取部署状态类型
function getDeploymentType(status: string | undefined): 'success' | 'warning' | 'danger' | 'info' {
  switch (status) {
    case 'deployed':
      return 'success'
    case 'failed':
      return 'danger'
    case 'pending':
      return 'warning'
    default:
      return 'info'
  }
}
</script>

<template>
  <div class="discovered-factors-pipeline">
    <!-- 工具栏 -->
    <div class="toolbar">
      <el-select
        v-model="localStageFilter"
        placeholder="选择阶段"
        clearable
        class="stage-select"
        @change="handleSearch"
      >
        <el-option label="全部" value="" />
        <el-option label="发现中" value="discovery" />
        <el-option label="评估中" value="evaluation" />
        <el-option label="验证中" value="validation" />
        <el-option label="部署中" value="deployment" />
        <el-option label="已完成" value="completed" />
        <el-option label="失败" value="failed" />
      </el-select>

      <el-input
        v-model="localKeyword"
        placeholder="搜索因子名称、描述或模型类型"
        clearable
        class="search-input"
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <!-- 因子列表表格 -->
    <el-table
      :data="factors"
      :loading="loading"
      stripe
      style="width: 100%"
      empty-text="暂无发现的因子"
      class="factors-table"
    >
      <el-table-column prop="name" label="因子名称" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="factor-name">{{ row.name }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="description" label="描述" min-width="250" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="factor-desc">{{ row.description }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="model_type" label="模型类型" width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <el-tag size="small" effect="plain">{{ row.model_type }}</el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="stage" label="流水线阶段" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getStageType(row.stage)" size="small" effect="dark">
            {{ getStageText(row.stage) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="validation_status" label="验证状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag
            v-if="row.validation_status"
            :type="getValidationType(row.validation_status)"
            size="small"
            effect="dark"
          >
            {{ row.validation_status === 'passed' ? '通过' : row.validation_status === 'failed' ? '失败' : '待验证' }}
          </el-tag>
          <span v-else class="muted">-</span>
        </template>
      </el-table-column>

      <el-table-column prop="deployment_status" label="部署状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag
            v-if="row.deployment_status"
            :type="getDeploymentType(row.deployment_status)"
            size="small"
            effect="dark"
          >
            {{ row.deployment_status === 'deployed' ? '已部署' : row.deployment_status === 'failed' ? '失败' : '待部署' }}
          </el-tag>
          <span v-else class="muted">-</span>
        </template>
      </el-table-column>

      <el-table-column label="性能指标" width="300">
        <template #default="{ row }">
          <div class="performance-metrics">
            <div class="metric-item">
              <span class="metric-label">IC均值:</span>
              <span class="metric-value">{{ formatValue(row.performance.ic_mean) }}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">IC IR:</span>
              <el-tag :type="row.performance.ic_ir > 0 ? 'success' : 'info'" size="small">
                {{ formatValue(row.performance.ic_ir) }}
              </el-tag>
            </div>
            <div class="metric-item">
              <span class="metric-label">夏普:</span>
              <el-tag :type="row.performance.sharpe_ratio > 1 ? 'success' : 'warning'" size="small">
                {{ formatValue(row.performance.sharpe_ratio) }}
              </el-tag>
            </div>
            <div class="metric-item">
              <span class="metric-label">收益:</span>
              <el-tag :type="row.performance.return > 0 ? 'success' : 'danger'" size="small">
                {{ formatPercent(row.performance.return) }}
              </el-tag>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column prop="evaluation_score" label="评估得分" width="120" align="center" sortable>
        <template #default="{ row }">
          <el-tag
            v-if="row.evaluation_score !== undefined"
            :type="row.evaluation_score > 0.7 ? 'success' : row.evaluation_score > 0.5 ? 'warning' : 'info'"
            size="small"
            effect="dark"
          >
            {{ formatValue(row.evaluation_score) }}
          </el-tag>
          <span v-else class="muted">-</span>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <div class="action-buttons">
            <el-button
              type="primary"
              link
              size="small"
              :icon="View"
              @click="handleView(row)"
            >
              查看
            </el-button>
            <el-button
              v-if="row.stage === 'validation' && row.validation_status === 'passed'"
              type="success"
              link
              size="small"
              :icon="Star"
              @click="handleDeploy(row)"
            >
              部署
            </el-button>
            <el-button
              v-if="row.stage === 'completed'"
              type="warning"
              link
              size="small"
              :icon="Download"
              @click="handleExport(row)"
            >
              导出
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

<script lang="ts">
import { Search } from '@element-plus/icons-vue'
</script>

<style scoped>
.discovered-factors-pipeline {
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

.stage-select {
  width: 150px;
}

.search-input {
  flex: 1;
  min-width: 300px;
  max-width: 400px;
}

.factors-table {
  border-radius: 8px;
}

.factor-name {
  font-weight: 600;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.factor-desc {
  color: var(--el-text-color-regular);
  font-size: 13px;
}

.performance-metrics {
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
  min-width: 60px;
}

.metric-value {
  color: var(--el-text-color-primary);
  font-weight: 500;
  font-size: 12px;
}

.muted {
  color: var(--el-text-color-placeholder);
  font-size: 13px;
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

  .stage-select,
  .search-input {
    width: 100%;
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


