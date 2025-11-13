/**
 * 因子风险平价服务组合式函数
 * 负责风险预算、权重分配、风险贡献与情景分析数据
 */

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/api/http'
import { portfolioApi } from '@/modules/portfolio/portfolioApi'

export interface RiskParitySummary {
  target_volatility: number
  realized_volatility: number
  diversification_ratio: number
  leverage: number
  tail_risk: number
  rebalanced: string
}

export interface RiskBudgetItem {
  factor_name: string
  weight: number
  risk_contribution: number
  marginal_risk: number
  budget_ratio: number
}

export interface ScenarioResult {
  scenario: string
  portfolio_return: number
  benchmark_return: number
  max_drawdown: number
}

export interface RiskContributionTimelinePoint {
  date: string
  cumulative_return: number
  portfolio_volatility: number
  diversification_ratio: number
}

export interface RiskParityConfig {
  method: string
  target_volatility: number
  leverage: number
  rebalance_frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly'
  constraints?: Array<{
    factor_name: string
    min_weight?: number
    max_weight?: number
  }>
}

export function useFactorRiskParity() {
  const loading = ref(false)
  const summary = ref<RiskParitySummary | null>(null)
  const riskBudget = ref<RiskBudgetItem[]>([])
  const scenarioResults = ref<ScenarioResult[]>([])
  const timeline = ref<RiskContributionTimelinePoint[]>([])
  const lastUpdated = ref<string>('')

  const methods = ref<string[]>([])
  const method = ref<string>('equal_risk_contribution')
  const targetVolatility = ref<number>(0.12)
  const leverage = ref<number>(1.0)
  const rebalanceFrequency = ref<'daily' | 'weekly' | 'monthly' | 'quarterly'>('monthly')

  const constraints = ref<RiskParityConfig['constraints']>([{
    factor_name: '动量因子',
    min_weight: 0.05,
    max_weight: 0.3
  }])

  const totalRiskContribution = computed(() => riskBudget.value.reduce((acc, curr) => acc + (curr.risk_contribution ?? 0), 0))

  function buildFallbackData() {
    summary.value = {
      target_volatility: 0.12,
      realized_volatility: 0.118,
      diversification_ratio: 2.1,
      leverage: 1.05,
      tail_risk: 0.045,
      rebalanced: '2024-07-30'
    }

    riskBudget.value = [
      { factor_name: '动量因子', weight: 0.28, risk_contribution: 0.24, marginal_risk: 0.31, budget_ratio: 0.25 },
      { factor_name: '价值因子', weight: 0.24, risk_contribution: 0.26, marginal_risk: 0.29, budget_ratio: 0.25 },
      { factor_name: '质量因子', weight: 0.22, risk_contribution: 0.25, marginal_risk: 0.28, budget_ratio: 0.25 },
      { factor_name: '低波因子', weight: 0.18, risk_contribution: 0.16, marginal_risk: 0.22, budget_ratio: 0.15 },
      { factor_name: '规模因子', weight: 0.08, risk_contribution: 0.09, marginal_risk: 0.12, budget_ratio: 0.10 }
    ]

    scenarioResults.value = [
      { scenario: '经济复苏', portfolio_return: 0.082, benchmark_return: 0.056, max_drawdown: -0.032 },
      { scenario: '通胀上升', portfolio_return: 0.064, benchmark_return: 0.038, max_drawdown: -0.041 },
      { scenario: '避险环境', portfolio_return: 0.052, benchmark_return: 0.029, max_drawdown: -0.021 }
    ]

    timeline.value = [
      { date: '2024-03-31', cumulative_return: 0.018, portfolio_volatility: 0.115, diversification_ratio: 2.08 },
      { date: '2024-04-30', cumulative_return: 0.032, portfolio_volatility: 0.117, diversification_ratio: 2.12 },
      { date: '2024-05-31', cumulative_return: 0.041, portfolio_volatility: 0.119, diversification_ratio: 2.15 },
      { date: '2024-06-30', cumulative_return: 0.057, portfolio_volatility: 0.118, diversification_ratio: 2.11 },
      { date: '2024-07-30', cumulative_return: 0.071, portfolio_volatility: 0.120, diversification_ratio: 2.09 }
    ]

    lastUpdated.value = new Date().toISOString()
  }

  async function loadMethods() {
    try {
      const response = await portfolioApi.getRiskParityMethods()
      const data = response?.data
      if (Array.isArray(data)) {
        methods.value = data
        if (!methods.value.includes(method.value) && methods.value.length > 0) {
          method.value = methods.value[0]
        }
      }
    } catch (error: any) {
      console.error('获取风险平价方法失败:', error)
      methods.value = ['equal_risk_contribution', 'minimum_variance', 'max_diversification']
    }
  }

  async function loadRiskParityData() {
    loading.value = true
    try {
      const response = await http.get('/api/factor-risk-parity/parity', {
        params: {
          method: method.value,
          target_volatility: targetVolatility.value,
          leverage: leverage.value,
          rebalance_frequency: rebalanceFrequency.value,
        }
      })

      const data = response?.data
      if (!data) {
        buildFallbackData()
        return
      }

      summary.value = data.summary ?? summary.value
      riskBudget.value = data.risk_budget ?? riskBudget.value
      scenarioResults.value = data.scenario_results ?? scenarioResults.value
      timeline.value = data.timeline ?? timeline.value
      lastUpdated.value = data.last_updated ?? new Date().toISOString()

      if (!summary.value || riskBudget.value.length === 0) {
        buildFallbackData()
      }
    } catch (error: any) {
      console.error('加载风险平价数据失败:', error)
      ElMessage.error('加载风险平价数据失败: ' + (error?.message || '未知错误'))
      buildFallbackData()
    } finally {
      loading.value = false
    }
  }

  async function runRiskParityOptimization(configOverrides?: Partial<RiskParityConfig>) {
    loading.value = true
    try {
      const payload: RiskParityConfig = {
        method: method.value,
        target_volatility: targetVolatility.value,
        leverage: leverage.value,
        rebalance_frequency: rebalanceFrequency.value,
        constraints: constraints.value,
        ...configOverrides,
      }

      const response = await portfolioApi.optimizeRiskParity(payload)
      if (response?.data) {
        ElMessage.success('风险平价优化已完成')
        await loadRiskParityData()
      }
    } catch (error: any) {
      console.error('运行风险平价优化失败:', error)
      ElMessage.error('运行风险平价优化失败: ' + (error?.message || '未知错误'))
    } finally {
      loading.value = false
    }
  }

  function updateConstraint(index: number, constraint: RiskParityConfig['constraints'][number]) {
    if (!constraints.value) {
      constraints.value = []
    }
    constraints.value[index] = constraint
  }

  function addConstraint() {
    if (!constraints.value) constraints.value = []
    constraints.value.push({ factor_name: '', min_weight: 0, max_weight: 0.4 })
  }

  function removeConstraint(index: number) {
    if (!constraints.value) return
    constraints.value.splice(index, 1)
  }

  function resetParameters() {
    method.value = methods.value[0] || 'equal_risk_contribution'
    targetVolatility.value = 0.12
    leverage.value = 1.0
    rebalanceFrequency.value = 'monthly'
    constraints.value = [{ factor_name: '动量因子', min_weight: 0.05, max_weight: 0.3 }]
  }

  return {
    loading,
    summary,
    riskBudget,
    scenarioResults,
    timeline,
    lastUpdated,
    methods,
    method,
    targetVolatility,
    leverage,
    rebalanceFrequency,
    constraints,
    totalRiskContribution,
    loadMethods,
    loadRiskParityData,
    runRiskParityOptimization,
    updateConstraint,
    addConstraint,
    removeConstraint,
    resetParameters,
  }
}
