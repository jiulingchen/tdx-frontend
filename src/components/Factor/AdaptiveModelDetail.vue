<script setup lang="ts">
import { computed } from 'vue'
import type { AdaptiveModel } from '@/modules/factor/composables/useAdaptiveModel'

interface Props {
  model: AdaptiveModel | null
  visible: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'update', model: AdaptiveModel): void
  (e: 'trigger-update', model: AdaptiveModel): void
}>()

const drawerVisible = computed({
  get: () => props.visible,
  set: (val) => {
    if (!val) {
      emit('close')
    }
  }
})

function handleUpdate() {
  if (props.model) {
    emit('update', props.model)
  }
}

function handleTriggerUpdate() {
  if (props.model) {
    emit('trigger-update', props.model)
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

// 获取状态类型
function getStatusType(status: string): 'success' | 'warning' | 'danger' | 'info' {
  switch (status) {
    case 'active':
      return 'success'
    case 'training':
      return 'warning'
    case 'inactive':
      return 'info'
    default:
      return 'info'
  }
}

// 获取状态文本
function getStatusText(status: string): string {
  switch (status) {
    case 'active':
      return '运行中'
    case 'training':
      return '训练中'
    case 'inactive':
      return '已停用'
    default:
      return status
  }
}

// 获取市场状态类型
function getMarketStateType(state: string): 'success' | 'warning' | 'danger' | 'info' {
  switch (state) {
    case 'bull':
      return 'success'
    case 'bear':
      return 'danger'
    case 'volatile':
      return 'warning'
    case 'stable':
      return 'info'
    default:
      return 'info'
  }
}

// 获取市场状态文本
function getMarketStateText(state: string): string {
  const stateMap: Record<string, string> = {
    'bull': '牛市',
    'bear': '熊市',
    'volatile': '波动',
    'stable': '稳定'
  }
  return stateMap[state] || state
}
</script>

<template>
  <el-drawer
    v-model="drawerVisible"
    :title="model ? `模型详情 - ${model.name}` : '模型详情'"
    :size="900"
    :close-on-click-modal="false"
    destroy-on-close
    class="adaptive-model-detail-drawer"
  >
    <template #header>
      <div class="drawer-header">
        <h3>{{ model?.name || '未选择模型' }}</h3>
        <p v-if="model" class="header-desc">自适应因子模型详细信息</p>
      </div>
    </template>

    <div v-if="model" class="drawer-body">
      <!-- 基本信息 -->
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">基本信息</span>
          </div>
        </template>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="模型名称">
            <span>{{ model.name }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(model.status)" size="small" effect="dark">
              {{ getStatusText(model.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="更新频率">
            <el-tag size="small" effect="plain">
              {{ model.update_frequency === 'daily' ? '每日' : model.update_frequency === 'weekly' ? '每周' : '每月' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="因子数量">
            <span>{{ model.factors?.length || 0 }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="最后更新">
            <span>{{ new Date(model.last_update).toLocaleString('zh-CN') }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="下次更新">
            <span>{{ new Date(model.next_update).toLocaleString('zh-CN') }}</span>
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 市场状态 -->
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">市场状态</span>
          </div>
        </template>
        <div class="market-state-grid">
          <div class="state-item">
            <div class="state-label">市场状态</div>
            <el-tag :type="getMarketStateType(model.market_state.state)" size="large" effect="dark" class="state-tag">
              {{ getMarketStateText(model.market_state.state) }}
            </el-tag>
          </div>
          <div class="state-item">
            <div class="state-label">波动率</div>
            <div class="state-value">{{ formatPercent(model.market_state.volatility) }}</div>
          </div>
          <div class="state-item">
            <div class="state-label">趋势</div>
            <div class="state-value">{{ formatValue(model.market_state.trend) }}</div>
          </div>
          <div class="state-item">
            <div class="state-label">流动性</div>
            <div class="state-value">{{ formatPercent(model.market_state.liquidity) }}</div>
          </div>
        </div>
      </el-card>

      <!-- 性能指标 -->
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">性能指标</span>
          </div>
        </template>
        <div class="metrics-grid">
          <div class="metric-item">
            <div class="metric-label">IC均值</div>
            <div class="metric-value">{{ formatValue(model.performance.ic_mean) }}</div>
          </div>
          <div class="metric-item">
            <div class="metric-label">IC IR</div>
            <el-tag :type="model.performance.ic_ir > 0 ? 'success' : 'info'" size="large" effect="dark" class="metric-tag">
              {{ formatValue(model.performance.ic_ir) }}
            </el-tag>
          </div>
          <div class="metric-item">
            <div class="metric-label">夏普比率</div>
            <el-tag :type="model.performance.sharpe_ratio > 1 ? 'success' : 'warning'" size="large" effect="dark" class="metric-tag">
              {{ formatValue(model.performance.sharpe_ratio) }}
            </el-tag>
          </div>
          <div class="metric-item highlight">
            <div class="metric-label">收益率</div>
            <el-tag :type="model.performance.return > 0 ? 'success' : 'danger'" size="large" effect="dark" class="metric-tag">
              {{ formatPercent(model.performance.return) }}
            </el-tag>
          </div>
          <div class="metric-item">
            <div class="metric-label">最大回撤</div>
            <el-tag type="danger" size="large" effect="dark" class="metric-tag">
              {{ formatPercent(model.performance.max_drawdown) }}
            </el-tag>
          </div>
        </div>
      </el-card>

      <!-- 因子权重 -->
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">因子权重 ({{ model.factors.length }})</span>
          </div>
        </template>
        <el-table :data="model.factors" border stripe max-height="400">
          <el-table-column prop="factor_name" label="因子名称" min-width="200" show-overflow-tooltip />
          <el-table-column prop="weight" label="当前权重" width="120" align="center" sortable>
            <template #default="{ row }">
              <el-tag :type="row.weight > 0 ? 'success' : 'info'" size="small" effect="dark">
                {{ formatPercent(row.weight) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="previous_weight" label="上次权重" width="120" align="center">
            <template #default="{ row }">
              <span v-if="row.previous_weight !== undefined">{{ formatPercent(row.previous_weight) }}</span>
              <span v-else class="muted">-</span>
            </template>
          </el-table-column>
          <el-table-column prop="weight_change" label="权重变化" width="120" align="center" sortable>
            <template #default="{ row }">
              <el-tag
                v-if="row.weight_change !== undefined"
                :type="row.weight_change > 0 ? 'success' : row.weight_change < 0 ? 'danger' : 'info'"
                size="small"
              >
                {{ row.weight_change > 0 ? '+' : '' }}{{ formatPercent(row.weight_change) }}
              </el-tag>
              <span v-else class="muted">-</span>
            </template>
          </el-table-column>
          <el-table-column prop="importance" label="重要性" width="120" align="center" sortable>
            <template #default="{ row }">
              <el-tag :type="row.importance > 0.7 ? 'success' : row.importance > 0.5 ? 'warning' : 'info'" size="small">
                {{ formatValue(row.importance) }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <el-empty v-else description="请选择模型查看详情" />

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="drawerVisible = false">关闭</el-button>
        <el-button v-if="model" type="warning" @click="handleUpdate">
          配置模型
        </el-button>
        <el-button v-if="model && model.status === 'active'" type="success" @click="handleTriggerUpdate">
          触发更新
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

.market-state-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  padding: 10px 0;
}

.state-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  background: var(--el-fill-color-lighter);
  transition: all 0.3s ease;
}

.state-item:hover {
  background: var(--el-fill-color-light);
  transform: translateY(-2px);
}

.state-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.state-value {
  font-size: 18px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}

.state-tag {
  font-size: 18px;
  padding: 8px 16px;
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

.muted {
  color: var(--el-text-color-placeholder);
  font-size: 13px;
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

  .market-state-grid,
  .metrics-grid {
    grid-template-columns: 1fr;
  }
}
</style>

<style>
.adaptive-model-detail-drawer .el-drawer__body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  height: calc(100% - 60px);
}

.adaptive-model-detail-drawer .drawer-body {
  flex: 1;
  overflow-y: auto;
}
</style>


