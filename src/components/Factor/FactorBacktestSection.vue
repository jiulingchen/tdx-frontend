<template>
  <div class="factor-backtest-section">
    <el-row :gutter="20">
      <!-- 左侧：回测配置 -->
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>
            <span>因子回测配置</span>
          </template>

          <el-form :model="backtestForm" label-width="120px">
            <el-form-item label="选择因子" required>
              <el-select
                v-model="backtestForm.factorName"
                placeholder="请选择因子"
                filterable
                style="width: 100%"
                @change="handleFactorChange"
              >
                <el-option
                  v-for="factor in factors"
                  :key="factor.id || factor.name"
                  :label="`${factor.name} - ${factor.description}`"
                  :value="factor.name"
                />
              </el-select>
            </el-form-item>

            <el-form-item label="回测开始日期" required>
              <el-date-picker
                v-model="backtestForm.startDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
              />
            </el-form-item>

            <el-form-item label="回测结束日期" required>
              <el-date-picker
                v-model="backtestForm.endDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
              />
            </el-form-item>

            <el-form-item label="调仓周期">
              <el-radio-group v-model="backtestForm.rebalancePeriod">
                <el-radio label="daily">日度</el-radio>
                <el-radio label="weekly">周度</el-radio>
                <el-radio label="monthly">月度</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="多空策略">
              <el-switch v-model="backtestForm.longShort" />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :loading="loading" @click="handleRunBacktest">
                运行回测
              </el-button>
              <el-button :loading="loading" @click="handleGetPerformance" :disabled="!backtestForm.factorName">
                性能分析
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <!-- 右侧：回测结果 -->
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>
            <span>回测结果</span>
          </template>

          <div v-if="backtestResult" class="backtest-result">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="因子">
                {{ backtestResult?.factorName || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="区间">
                {{ (backtestResult?.startDate || '-') + ' ~ ' + (backtestResult?.endDate || '-') }}
              </el-descriptions-item>
              <el-descriptions-item label="模式">
                {{ backtestResult?.config?.mode || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="调仓频率">
                {{ backtestResult?.config?.rebalancePeriod || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="因子列表" :span="2">
                {{ (backtestResult?.config?.factors && backtestResult.config.factors.length)
                  ? backtestResult.config.factors.join(', ')
                  : (backtestResult?.factorName || '-') }}
              </el-descriptions-item>
              <el-descriptions-item label="总收益率">
                {{ (metrics.totalReturn * 100).toFixed(2) }}%
              </el-descriptions-item>
              <el-descriptions-item label="年化收益率">
                {{ (metrics.annualizedReturn * 100).toFixed(2) }}%
              </el-descriptions-item>
              <el-descriptions-item label="夏普比率">
                {{ metrics.sharpeRatio.toFixed(2) }}
              </el-descriptions-item>
              <el-descriptions-item label="Sortino">
                {{ metrics.sortinoRatio.toFixed(2) }}
              </el-descriptions-item>
              <el-descriptions-item label="最大回撤">
                {{ (metrics.maxDrawdown * 100).toFixed(2) }}%
              </el-descriptions-item>
              <el-descriptions-item label="Calmar">
                {{ metrics.calmarRatio.toFixed(2) }}
              </el-descriptions-item>
              <el-descriptions-item label="波动率">
                {{ (metrics.volatility * 100).toFixed(2) }}%
              </el-descriptions-item>
              <el-descriptions-item label="胜率">
                {{ (metrics.winRate * 100).toFixed(2) }}%
              </el-descriptions-item>
              <el-descriptions-item label="IC">
                {{ metrics.ic.toFixed(3) }}
              </el-descriptions-item>
              <el-descriptions-item label="IR">
                {{ metrics.ir.toFixed(2) }}
              </el-descriptions-item>
            </el-descriptions>

            <div style="height: 12px;" />

            <el-descriptions v-if="advanced" :column="2" border>
              <template #title>高级指标</template>
              <el-descriptions-item label="Tracking Error">
                {{ formatNum(advanced.trackingError) }}
              </el-descriptions-item>
              <el-descriptions-item label="Beta">
                {{ formatNum(advanced.beta) }}
              </el-descriptions-item>
              <el-descriptions-item label="Alpha">
                {{ formatNum(advanced.alpha) }}
              </el-descriptions-item>
              <el-descriptions-item label="VaR(95%)">
                {{ formatNum(advanced.var95) }}
              </el-descriptions-item>
              <el-descriptions-item label="CVaR(95%)">
                {{ formatNum(advanced.cvar95) }}
              </el-descriptions-item>
              <el-descriptions-item label="下行波动">
                {{ formatNum(advanced.downsideDeviation) }}
              </el-descriptions-item>
              <el-descriptions-item label="Upside Capture">
                {{ formatNum(advanced.upsideCapture) }}
              </el-descriptions-item>
              <el-descriptions-item label="Downside Capture">
                {{ formatNum(advanced.downsideCapture) }}
              </el-descriptions-item>
              <el-descriptions-item label="Profit Factor">
                {{ formatNum(advanced.profitFactor) }}
              </el-descriptions-item>
              <el-descriptions-item label="平均盈利">
                {{ formatNum(advanced.averageWin) }}
              </el-descriptions-item>
              <el-descriptions-item label="平均亏损">
                {{ formatNum(advanced.averageLoss) }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
          <el-empty v-else description="暂无回测结果" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { Factor, FactorBacktestResult } from '@/modules/factor'
import { useFactorModelStore } from '@/modules/factor/factorModelStore'

interface Props {
  loading: boolean
  factors: Factor[]
  selectedFactor: Factor | null
  backtestResult?: FactorBacktestResult | null
}

const props = defineProps<Props>()
const store = useFactorModelStore()

const emit = defineEmits<{
  (e: 'run-backtest', params: any): void
  (e: 'get-performance', factorName: string, params?: any): void
  (e: 'select-factor', factorName: string): void
}>()

const backtestForm = ref<{
  factorName: string
  startDate: string | Date | null
  endDate: string | Date | null
  rebalancePeriod: 'daily' | 'weekly' | 'monthly'
  longShort: boolean
}>({
  factorName: '',
  startDate: null,
  endDate: null,
  rebalancePeriod: 'daily',
  longShort: false
})

const backtestResult = computed<FactorBacktestResult | null>(() => {
  if (props.backtestResult) return props.backtestResult
  const key = props.selectedFactor?.name || props.selectedFactor?.id
  if (key && store.backtestResults[key]) {
    return store.backtestResults[key]
  }
  return null
})
const defaultMetrics = {
  totalReturn: 0,
  annualizedReturn: 0,
  sharpeRatio: 0,
  sortinoRatio: 0,
  calmarRatio: 0,
  maxDrawdown: 0,
  volatility: 0,
  winRate: 0,
  ic: 0,
  ir: 0,
  rankIc: 0
}
const metrics = computed(() => backtestResult.value?.metrics ?? defaultMetrics)
const advanced = computed(() => backtestResult.value?.advancedMetrics)

const formatNum = (v?: number) => {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return '-'
  // 对于比例类数值（如tracking error、var等），这里直接两位小数展示；具体单位由后端定义
  return Number(v).toFixed(4)
}

// 监听选中的因子
watch(() => props.selectedFactor, (factor) => {
  if (factor) {
    backtestForm.value.factorName = factor.name
  }
}, { immediate: true })

const handleFactorChange = (factorName: string) => {
  emit('select-factor', factorName)
}

const handleRunBacktest = () => {
  if (!backtestForm.value.factorName) {
    ElMessage.warning('请选择因子')
    return
  }
  if (!backtestForm.value.startDate || !backtestForm.value.endDate) {
    ElMessage.warning('请选择回测日期范围')
    return
  }
  
  const params = {
    factorName: backtestForm.value.factorName,
    startDate: typeof backtestForm.value.startDate === 'string'
      ? backtestForm.value.startDate
      : (backtestForm.value.startDate as any)?.toISOString()?.split('T')[0] || '',
    endDate: typeof backtestForm.value.endDate === 'string'
      ? backtestForm.value.endDate
      : (backtestForm.value.endDate as any)?.toISOString()?.split('T')[0] || '',
    rebalancePeriod: backtestForm.value.rebalancePeriod,
    longShort: backtestForm.value.longShort
  }
  
  emit('run-backtest', params)
}

const handleGetPerformance = () => {
  if (!backtestForm.value.factorName) {
    ElMessage.warning('请选择因子')
    return
  }
  
  const params = {
    startDate: typeof backtestForm.value.startDate === 'string'
      ? backtestForm.value.startDate
      : (backtestForm.value.startDate as any)?.toISOString()?.split('T')[0] || undefined,
    endDate: typeof backtestForm.value.endDate === 'string'
      ? backtestForm.value.endDate
      : (backtestForm.value.endDate as any)?.toISOString()?.split('T')[0] || undefined
  }
  
  emit('get-performance', backtestForm.value.factorName, params)
}
</script>

<style scoped>
.factor-backtest-section {
  padding: 20px;
}

.backtest-result {
  padding: 20px;
}
</style>


