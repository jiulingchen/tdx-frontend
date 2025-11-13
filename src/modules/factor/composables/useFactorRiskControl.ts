/**
 * 因子风险控制服务组合式函数
 * 提供因子暴露监控、风格归因、行业与因子中性化约束等功能
 */

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/api/http'
import { FactorLibraryApiService } from '../factorModelApiService'
import type { Factor } from '../types/factorModelTypes'

// 因子暴露数据
export interface FactorExposure {
  factor_name: string
  exposure: number
  exposure_pct: number
  risk_contribution: number
  style_attribution?: {
    style: string
    exposure: number
    contribution: number
  }[]
}

// 行业暴露数据
export interface IndustryExposure {
  industry: string
  exposure: number
  exposure_pct: number
  risk_contribution: number
  neutralized: boolean
}

// 因子风险指标
export interface FactorRiskMetrics {
  max_drawdown: number
  var_95: number
  cvar_95: number
  information_ratio: number
  volatility: number
  beta: number
  alpha: number
  sharpe_ratio: number
  sortino_ratio: number
}

// 因子相关性矩阵
export interface FactorCorrelation {
  factor1: string
  factor2: string
  correlation: number
}

// 风险控制配置
export interface RiskControlConfig {
  factor_name?: string
  max_exposure?: number
  max_industry_exposure?: number
  neutralization_factors?: string[]
  neutralization_industries?: string[]
  constraints?: Array<{
    type: 'exposure_limit' | 'correlation_limit' | 'neutralization'
    factor?: string
    industry?: string
    limit?: number
  }>
}

export function useFactorRiskControl() {
  // 状态
  const loading = ref(false)
  const factors = ref<Factor[]>([])
  const factorExposures = ref<FactorExposure[]>([])
  const industryExposures = ref<IndustryExposure[]>([])
  const riskMetrics = ref<FactorRiskMetrics | null>(null)
  const correlationMatrix = ref<FactorCorrelation[]>([])
  
  // 筛选
  const selectedFactor = ref<string>('')
  const keyword = ref('')

  // 计算属性
  const filteredExposures = computed(() => {
    let result = factorExposures.value

    // 因子筛选
    if (selectedFactor.value) {
      result = result.filter(e => e.factor_name === selectedFactor.value)
    }

    // 关键词搜索
    if (keyword.value) {
      const k = keyword.value.toLowerCase()
      result = result.filter(e =>
        e.factor_name?.toLowerCase().includes(k) ||
        e.style_attribution?.some(s => s.style?.toLowerCase().includes(k))
      )
    }

    return result
  })

  // 方法
  async function loadFactors() {
    try {
      const result = await FactorLibraryApiService.listFactors()
      factors.value = result.items
    } catch (error: any) {
      console.error('加载因子列表失败:', error)
      factors.value = []
    }
  }

  async function loadFactorExposures(factorName?: string) {
    loading.value = true
    try {
      const response = await http.get('/api/factor-risk/risk', {
        params: {
          factor_name: factorName
        }
      })

      let data = response?.data
      
      // 处理不同的响应格式
      if (data) {
        if (data.exposures && Array.isArray(data.exposures)) {
          factorExposures.value = data.exposures
        } else if (data.factor_exposures && Array.isArray(data.factor_exposures)) {
          factorExposures.value = data.factor_exposures
        } else if (Array.isArray(data)) {
          factorExposures.value = data
        } else {
          factorExposures.value = []
        }

        if (data.industry_exposures && Array.isArray(data.industry_exposures)) {
          industryExposures.value = data.industry_exposures
        } else if (data.industries && Array.isArray(data.industries)) {
          industryExposures.value = data.industries
        }

        if (data.metrics) {
          riskMetrics.value = data.metrics
        } else if (data.risk_metrics) {
          riskMetrics.value = data.risk_metrics
        }

        if (data.correlation && Array.isArray(data.correlation)) {
          correlationMatrix.value = data.correlation
        } else if (data.correlation_matrix && Array.isArray(data.correlation_matrix)) {
          correlationMatrix.value = data.correlation_matrix
        }
      } else {
        factorExposures.value = []
        industryExposures.value = []
        riskMetrics.value = null
        correlationMatrix.value = []
      }
    } catch (error: any) {
      console.error('加载因子暴露数据失败:', error)
      ElMessage.error('加载因子暴露数据失败: ' + (error?.message || '未知错误'))
      factorExposures.value = []
      industryExposures.value = []
      riskMetrics.value = null
      correlationMatrix.value = []
    } finally {
      loading.value = false
    }
  }

  async function applyRiskControl(config: RiskControlConfig) {
    loading.value = true
    try {
      const response = await http.post('/api/factor-risk/control', config)
      const result = response?.data
      
      if (result) {
        ElMessage.success('风险控制配置已应用')
        // 重新加载数据
        await loadFactorExposures(config.factor_name)
        return result
      }
      throw new Error('配置结果为空')
    } catch (error: any) {
      console.error('应用风险控制失败:', error)
      ElMessage.error('应用风险控制失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    // 搜索是前端过滤，不需要重新加载
  }

  function handleFactorChange() {
    loadFactorExposures(selectedFactor.value || undefined)
  }

  return {
    // 状态
    loading,
    factors,
    factorExposures,
    industryExposures,
    riskMetrics,
    correlationMatrix,
    selectedFactor,
    keyword,
    
    // 计算属性
    filteredExposures,
    
    // 方法
    loadFactors,
    loadFactorExposures,
    applyRiskControl,
    handleSearch,
    handleFactorChange
  }
}


