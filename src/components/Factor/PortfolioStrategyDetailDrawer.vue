<script setup lang="ts">
import { computed } from 'vue'
import type { FactorPortfolioStrategy, OptimizationResult } from '@/modules/factor/composables/useFactorPortfolioStrategy'

interface Props {
  visible: boolean
  strategy: FactorPortfolioStrategy | null
  optimizationResult: OptimizationResult | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const drawerVisible = computed({
  get: () => props.visible,
  set: (val) => {
    if (!val) {
      emit('close')
    }
  }
})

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

// 格式化日期时间
function formatDateTime(dateStr: string | undefined): string {
  if (!dateStr) return '-'
  try {
    const date = new Date(dateStr)
    return date.toLocaleString('zh-CN')
  } catch {
    return dateStr
  }
}
</script>

<template>
  <el-drawer
    v-model="drawerVisible"
    title="策略详情"
    size="600px"
    :close-on-click-modal="false"
  >
    <div v-if="strategy" class="strategy-detail">
      <!-- 基本信息 -->
      <el-card shadow="never" class="detail-section">
        <template #header>
          <span class="section-title">基本信息</span>
        </template>
        <div class="detail-content">
          <div class="detail-item">
            <span class="detail-label">策略名称:</span>
            <span class="detail-value">{{ strategy.name }}</span>
          </div>
          <div v-if="strategy.description" class="detail-item">
            <span class="detail-label">策略描述:</span>
            <span class="detail-value">{{ strategy.description }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">因子数量:</span>
            <span class="detail-value">{{ strategy.factors.length }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">总权重:</span>
            <span class="detail-value">{{ formatPercent(strategy.total_weight) }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">状态:</span>
            <el-tag :type="strategy.status === 'active' ? 'success' : 'info'" size="small">
              {{ strategy.status === 'active' ? '激活' : strategy.status === 'optimizing' ? '优化中' : strategy.status === 'error' ? '错误' : '停用' }}
            </el-tag>
          </div>
          <div class="detail-item">
            <span class="detail-label">创建时间:</span>
            <span class="detail-value">{{ formatDateTime(strategy.created_at) }}</span>
          </div>
          <div v-if="strategy.updated_at" class="detail-item">
            <span class="detail-label">更新时间:</span>
            <span class="detail-value">{{ formatDateTime(strategy.updated_at) }}</span>
          </div>
        </div>
      </el-card>

      <!-- 因子权重 -->
      <el-card shadow="never" class="detail-section">
        <template #header>
          <span class="section-title">因子权重</span>
        </template>
        <el-table :data="strategy.factors" stripe style="width: 100%">
          <el-table-column prop="factor_name" label="因子名称" min-width="200" />
          <el-table-column prop="weight" label="权重" width="120" align="center">
            <template #default="{ row }">
              <span class="weight-value">{{ formatPercent(row.weight) }}</span>
            </template>
          </el-table-column>
          <el-table-column v-if="strategy.factors[0]?.exposure !== undefined" prop="exposure" label="暴露度" width="120" align="center">
            <template #default="{ row }">
              <span class="exposure-value">{{ formatValue(row.exposure) }}</span>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- 风险指标 -->
      <el-card v-if="strategy.risk_metrics" shadow="never" class="detail-section">
        <template #header>
          <span class="section-title">风险指标</span>
        </template>
        <div class="detail-content">
          <div class="detail-item">
            <span class="detail-label">波动率:</span>
            <span class="detail-value">{{ formatPercent(strategy.risk_metrics.volatility) }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">夏普比率:</span>
            <span class="detail-value">{{ formatValue(strategy.risk_metrics.sharpe_ratio) }}</span>
          </div>
          <div v-if="strategy.risk_metrics.max_drawdown !== undefined" class="detail-item">
            <span class="detail-label">最大回撤:</span>
            <span class="detail-value">{{ formatPercent(strategy.risk_metrics.max_drawdown) }}</span>
          </div>
          <div v-if="strategy.risk_metrics.var_95 !== undefined" class="detail-item">
            <span class="detail-label">VaR(95%):</span>
            <span class="detail-value">{{ formatPercent(strategy.risk_metrics.var_95) }}</span>
          </div>
        </div>
      </el-card>

      <!-- 优化结果 -->
      <el-card v-if="optimizationResult" shadow="never" class="detail-section">
        <template #header>
          <span class="section-title">优化结果</span>
        </template>
        <div class="detail-content">
          <div class="detail-item">
            <span class="detail-label">优化状态:</span>
            <el-tag :type="optimizationResult.status === 'success' ? 'success' : optimizationResult.status === 'partial' ? 'warning' : 'danger'" size="small">
              {{ optimizationResult.status === 'success' ? '成功' : optimizationResult.status === 'partial' ? '部分成功' : '失败' }}
            </el-tag>
          </div>
          <div v-if="optimizationResult.message" class="detail-item">
            <span class="detail-label">消息:</span>
            <span class="detail-value">{{ optimizationResult.message }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">优化时间:</span>
            <span class="detail-value">{{ formatDateTime(optimizationResult.optimization_time) }}</span>
          </div>
          <div v-if="optimizationResult.metrics" class="metrics-grid">
            <div class="metric-card">
              <div class="metric-label">预期收益率</div>
              <div class="metric-value">{{ formatPercent(optimizationResult.metrics.expected_return) }}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">波动率</div>
              <div class="metric-value">{{ formatPercent(optimizationResult.metrics.volatility) }}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">夏普比率</div>
              <div class="metric-value">{{ formatValue(optimizationResult.metrics.sharpe_ratio) }}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">最大回撤</div>
              <div class="metric-value">{{ formatPercent(optimizationResult.metrics.max_drawdown) }}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">VaR(95%)</div>
              <div class="metric-value">{{ formatPercent(optimizationResult.metrics.var_95) }}</div>
            </div>
          </div>
          <div v-if="optimizationResult.factors && optimizationResult.factors.length > 0" class="optimized-factors">
            <div class="sub-title">优化后的因子权重</div>
            <el-table :data="optimizationResult.factors" stripe style="width: 100%">
              <el-table-column prop="factor_name" label="因子名称" min-width="200" />
              <el-table-column prop="weight" label="权重" width="120" align="center">
                <template #default="{ row }">
                  <span class="weight-value">{{ formatPercent(row.weight) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="exposure" label="暴露度" width="120" align="center">
                <template #default="{ row }">
                  <span class="exposure-value">{{ formatValue(row.exposure) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="contribution" label="贡献度" width="120" align="center">
                <template #default="{ row }">
                  <span class="contribution-value">{{ formatPercent(row.contribution) }}</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </el-card>
    </div>
    <div v-else class="empty-state">
      <el-empty description="暂无策略详情" />
    </div>
  </el-drawer>
</template>

<style scoped>
.strategy-detail {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-section {
  border-radius: 8px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
}

.detail-label {
  color: var(--el-text-color-secondary);
  min-width: 100px;
}

.detail-value {
  color: var(--el-text-color-primary);
  font-weight: 500;
}

.weight-value,
.exposure-value,
.contribution-value {
  color: var(--el-text-color-primary);
  font-weight: 500;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  margin-top: 16px;
}

.metric-card {
  padding: 16px;
  border-radius: 8px;
  background: var(--el-fill-color-lighter);
  text-align: center;
}

.metric-label {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-bottom: 8px;
}

.metric-value {
  font-size: 20px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.optimized-factors {
  margin-top: 20px;
}

.sub-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin-bottom: 12px;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>

