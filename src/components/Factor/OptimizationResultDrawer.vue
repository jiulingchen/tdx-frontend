<script setup lang="ts">
import { computed } from 'vue'
import { Loading } from '@element-plus/icons-vue'
import type { OptimizationTask, OptimizationResult } from '@/modules/factor/composables/useMultiFactorOptimizer'

interface Props {
  visible: boolean
  task: OptimizationTask | null
  result: OptimizationResult | null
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

// 格式化时间（秒）
function formatTime(seconds: number | undefined): string {
  if (seconds === undefined || seconds === null) return '-'
  if (seconds < 60) {
    return `${seconds.toFixed(2)} 秒`
  } else if (seconds < 3600) {
    return `${(seconds / 60).toFixed(2)} 分钟`
  } else {
    return `${(seconds / 3600).toFixed(2)} 小时`
  }
}
</script>

<template>
  <el-drawer
    v-model="drawerVisible"
    title="优化结果详情"
    size="700px"
    :close-on-click-modal="false"
  >
    <div v-if="task" class="optimization-result-detail">
      <!-- 任务信息 -->
      <el-card shadow="never" class="detail-section">
        <template #header>
          <span class="section-title">任务信息</span>
        </template>
        <div class="detail-content">
          <div class="detail-item">
            <span class="detail-label">任务名称:</span>
            <span class="detail-value">{{ task.name }}</span>
          </div>
          <div v-if="task.description" class="detail-item">
            <span class="detail-label">任务描述:</span>
            <span class="detail-value">{{ task.description }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">优化目标:</span>
            <span class="detail-value">{{ 
              task.objective === 'maximize_sharpe' ? '最大化夏普比率' :
              task.objective === 'minimize_volatility' ? '最小化波动率' :
              task.objective === 'maximize_return' ? '最大化收益' :
              task.objective === 'minimize_var' ? '最小化VaR' : '自定义'
            }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">优化方法:</span>
            <span class="detail-value">{{
              task.optimization_method === 'gradient_descent' ? '梯度下降' :
              task.optimization_method === 'genetic_algorithm' ? '遗传算法' :
              task.optimization_method === 'particle_swarm' ? '粒子群' :
              task.optimization_method === 'simulated_annealing' ? '模拟退火' :
              task.optimization_method === 'bayesian_optimization' ? '贝叶斯优化' : task.optimization_method
            }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">状态:</span>
            <el-tag :type="task.status === 'completed' ? 'success' : task.status === 'failed' ? 'danger' : 'info'" size="small">
              {{ 
                task.status === 'completed' ? '已完成' :
                task.status === 'running' ? '运行中' :
                task.status === 'pending' ? '待执行' :
                task.status === 'failed' ? '失败' : '已取消'
              }}
            </el-tag>
          </div>
          <div class="detail-item">
            <span class="detail-label">创建时间:</span>
            <span class="detail-value">{{ formatDateTime(task.created_at) }}</span>
          </div>
        </div>
      </el-card>

      <!-- 优化结果 -->
      <el-card v-if="result" shadow="never" class="detail-section">
        <template #header>
          <span class="section-title">优化结果</span>
        </template>
        <div class="detail-content">
          <div class="detail-item">
            <span class="detail-label">约束满足:</span>
            <el-tag :type="result.constraints_satisfied ? 'success' : 'warning'" size="small">
              {{ result.constraints_satisfied ? '是' : '否' }}
            </el-tag>
          </div>
          <div class="detail-item">
            <span class="detail-label">收敛:</span>
            <el-tag :type="result.convergence ? 'success' : 'warning'" size="small">
              {{ result.convergence ? '是' : '否' }}
            </el-tag>
          </div>
          <div class="detail-item">
            <span class="detail-label">迭代次数:</span>
            <span class="detail-value">{{ result.iterations }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">优化时间:</span>
            <span class="detail-value">{{ formatTime(result.optimization_time) }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">结果时间:</span>
            <span class="detail-value">{{ formatDateTime(result.created_at) }}</span>
          </div>

          <div class="metrics-grid">
            <div class="metric-card">
              <div class="metric-label">预期收益率</div>
              <div class="metric-value">{{ formatPercent(result.metrics.expected_return) }}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">波动率</div>
              <div class="metric-value">{{ formatPercent(result.metrics.volatility) }}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">夏普比率</div>
              <div class="metric-value">{{ formatValue(result.metrics.sharpe_ratio) }}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">最大回撤</div>
              <div class="metric-value">{{ formatPercent(result.metrics.max_drawdown) }}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">VaR(95%)</div>
              <div class="metric-value">{{ formatPercent(result.metrics.var_95) }}</div>
            </div>
            <div v-if="result.metrics.information_ratio !== undefined" class="metric-card">
              <div class="metric-label">信息比率</div>
              <div class="metric-value">{{ formatValue(result.metrics.information_ratio) }}</div>
            </div>
            <div v-if="result.metrics.tracking_error !== undefined" class="metric-card">
              <div class="metric-label">跟踪误差</div>
              <div class="metric-value">{{ formatPercent(result.metrics.tracking_error) }}</div>
            </div>
          </div>

          <div v-if="result.factors && result.factors.length > 0" class="optimized-factors">
            <div class="sub-title">优化后的因子权重</div>
            <el-table :data="result.factors" stripe style="width: 100%">
              <el-table-column prop="factor_name" label="因子名称" min-width="200" />
              <el-table-column prop="optimized_weight" label="优化权重" width="120" align="center">
                <template #default="{ row }">
                  <span class="weight-value">{{ formatPercent(row.optimized_weight) }}</span>
                </template>
              </el-table-column>
              <el-table-column v-if="result.factors[0]?.initial_weight !== undefined" prop="initial_weight" label="初始权重" width="120" align="center">
                <template #default="{ row }">
                  <span class="weight-value">{{ formatPercent(row.initial_weight) }}</span>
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

      <!-- 无结果提示 -->
      <el-card v-else shadow="never" class="detail-section">
        <template #header>
          <span class="section-title">优化结果</span>
        </template>
        <div class="empty-result">
          <el-empty description="暂无优化结果" />
          <div v-if="task.status === 'running'" class="running-tip">
            <el-icon class="is-loading"><Loading /></el-icon>
            <span>优化任务正在运行中...</span>
          </div>
        </div>
      </el-card>
    </div>
    <div v-else class="empty-state">
      <el-empty description="暂无任务详情" />
    </div>
  </el-drawer>
</template>

<style scoped>
.optimization-result-detail {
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
  min-width: 120px;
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

.empty-state,
.empty-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

.running-tip {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  color: var(--el-text-color-secondary);
  font-size: 14px;
}

.is-loading {
  animation: rotating 2s linear infinite;
}

@keyframes rotating {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>

