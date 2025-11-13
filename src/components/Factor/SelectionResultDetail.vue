<script setup lang="ts">
import { computed } from 'vue'
import type { SelectionResult } from '@/modules/factor/composables/useFactorSelection'

interface Props {
  result: SelectionResult | null
  visible: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'export', result: SelectionResult): void
}>()

const drawerVisible = computed({
  get: () => props.visible,
  set: (val) => {
    if (!val) {
      emit('close')
    }
  }
})

function handleExport() {
  if (props.result) {
    emit('export', props.result)
  }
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

// 获取方法文本
function getMethodText(method: string): string {
  const methodMap: Record<string, string> = {
    'greedy': '贪心选择',
    'optimal_subset': '最优子集',
    'redundancy_removal': '去冗余',
    'multi_objective': '多目标优化'
  }
  return methodMap[method] || method
}
</script>

<template>
  <el-drawer
    v-model="drawerVisible"
    :title="result ? `选择结果详情 - ${result.name}` : '选择结果详情'"
    :size="900"
    :close-on-click-modal="false"
    destroy-on-close
    class="selection-result-detail-drawer"
  >
    <template #header>
      <div class="drawer-header">
        <h3>{{ result?.name || '未选择结果' }}</h3>
        <p v-if="result" class="header-desc">智能因子选择详细结果</p>
      </div>
    </template>

    <div v-if="result" class="drawer-body">
      <!-- 基本信息 -->
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">基本信息</span>
          </div>
        </template>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="结果名称">
            <span>{{ result.name }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="选择方法">
            <el-tag size="small" effect="dark">{{ getMethodText(result.selection_method) }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="候选因子数">
            <span>{{ result.metrics.total_factors }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="选中因子数">
            <el-tag type="success" size="small">{{ result.metrics.selected_count }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            <span>{{ new Date(result.created_at).toLocaleString('zh-CN') }}</span>
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 组合性能指标 -->
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">组合性能指标</span>
          </div>
        </template>
        <div class="metrics-grid">
          <div class="metric-item">
            <div class="metric-label">平均IC</div>
            <div class="metric-value">{{ formatValue(result.metrics.average_ic) }}</div>
          </div>
          <div class="metric-item">
            <div class="metric-label">平均IR</div>
            <el-tag :type="result.metrics.average_ir > 0 ? 'success' : 'info'" size="large" effect="dark" class="metric-tag">
              {{ formatValue(result.metrics.average_ir) }}
            </el-tag>
          </div>
          <div class="metric-item">
            <div class="metric-label">组合夏普比率</div>
            <el-tag :type="result.metrics.portfolio_sharpe > 1 ? 'success' : 'warning'" size="large" effect="dark" class="metric-tag">
              {{ formatValue(result.metrics.portfolio_sharpe) }}
            </el-tag>
          </div>
          <div class="metric-item highlight">
            <div class="metric-label">组合收益率</div>
            <el-tag :type="result.metrics.portfolio_return > 0 ? 'success' : 'danger'" size="large" effect="dark" class="metric-tag">
              {{ formatPercent(result.metrics.portfolio_return) }}
            </el-tag>
          </div>
        </div>
      </el-card>

      <!-- 选中的因子列表 -->
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">选中的因子 ({{ result.selected_factors.length }})</span>
          </div>
        </template>
        <el-table :data="result.selected_factors" border stripe max-height="400">
          <el-table-column prop="factor_name" label="因子名称" min-width="200" show-overflow-tooltip />
          <el-table-column prop="score" label="综合得分" width="120" align="center" sortable>
            <template #default="{ row }">
              <el-tag :type="row.score > 0.7 ? 'success' : row.score > 0.5 ? 'warning' : 'info'" size="small">
                {{ formatValue(row.score) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="stability_score" label="稳定性" width="120" align="center" sortable>
            <template #default="{ row }">
              <el-tag :type="row.stability_score > 0.7 ? 'success' : 'warning'" size="small">
                {{ formatValue(row.stability_score) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="return_score" label="收益得分" width="120" align="center" sortable>
            <template #default="{ row }">
              <el-tag :type="row.return_score > 0.7 ? 'success' : 'warning'" size="small">
                {{ formatValue(row.return_score) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="ic_mean" label="IC均值" width="120" align="center" sortable>
            <template #default="{ row }">
              <span>{{ formatValue(row.ic_mean) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="ic_ir" label="IC IR" width="120" align="center" sortable>
            <template #default="{ row }">
              <el-tag :type="row.ic_ir > 0 ? 'success' : 'info'" size="small">
                {{ formatValue(row.ic_ir) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="sharpe_ratio" label="夏普比率" width="120" align="center" sortable>
            <template #default="{ row }">
              <el-tag :type="row.sharpe_ratio > 1 ? 'success' : 'warning'" size="small">
                {{ formatValue(row.sharpe_ratio) }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <el-empty v-else description="请选择结果查看详情" />

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="drawerVisible = false">关闭</el-button>
        <el-button v-if="result" type="primary" @click="handleExport">
          导出结果
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<style scoped>
.drawer-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.drawer-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.header-desc {
  margin: 0;
  font-size: 13px;
  color: var(--el-text-color-regular);
  line-height: 1.5;
}

.drawer-body {
  padding: 20px 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-card {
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

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  padding: 10px 0;
}

.metric-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  background: var(--el-fill-color-lighter);
  transition: all 0.3s ease;
}

.metric-item:hover {
  background: var(--el-fill-color-light);
  transform: translateY(-2px);
}

.metric-item.highlight {
  background: linear-gradient(135deg, var(--el-color-primary-light-9), var(--el-color-primary-light-8));
  border: 2px solid var(--el-color-primary-light-7);
}

.metric-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.metric-value {
  font-size: 18px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}

.metric-tag {
  font-size: 18px;
  padding: 8px 16px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--el-border-color-lighter);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .drawer-body {
    padding: 16px 0;
    gap: 16px;
  }

  .metrics-grid {
    grid-template-columns: 1fr;
  }
}
</style>

<style>
.selection-result-detail-drawer .el-drawer__body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  height: calc(100% - 60px);
}

.selection-result-detail-drawer .drawer-body {
  flex: 1;
  overflow-y: auto;
}
</style>


