/**
 * 因子相关性分析服务组合式函数
 * 提供因子间相关结构、冗余度与共线性诊断等功能
 */

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/api/http'
import { FactorLibraryApiService } from '../factorModelApiService'
import type { Factor } from '../types/factorModelTypes'

// 因子相关性
export interface FactorCorrelation {
  factor1: string
  factor2: string
  correlation: number
  p_value?: number
  significance?: 'high' | 'medium' | 'low' | 'none'
}

// 滚动相关性
export interface RollingCorrelation {
  date: string
  factor1: string
  factor2: string
  correlation: number
  window_size: number
}

// 高相关性因子对
export interface TopCorrelationPair {
  factor1: string
  factor2: string
  correlation: number
  rank: number
  risk_level: 'high' | 'medium' | 'low'
}

// 共线性诊断
export interface CollinearityDiagnostic {
  factor: string
  vif: number // 方差膨胀因子
  tolerance: number
  condition_index?: number
  risk_level: 'high' | 'medium' | 'low'
}

// 冗余度分析
export interface RedundancyAnalysis {
  factor: string
  redundancy_score: number
  redundant_factors: Array<{
    factor_name: string
    correlation: number
    contribution: number
  }>
  risk_level: 'high' | 'medium' | 'low'
}

// 相关性分析配置
export interface CorrelationAnalysisConfig {
  factors: string[]
  method?: 'pearson' | 'spearman' | 'kendall'
  start_date?: string
  end_date?: string
  window_size?: number // 用于滚动相关性
  min_correlation?: number // 用于筛选高相关性对
  include_p_value?: boolean
}

export function useFactorCorrelation() {
  // 状态
  const loading = ref(false)
  const factors = ref<Factor[]>([])
  const correlationMatrix = ref<FactorCorrelation[]>([])
  const rollingCorrelations = ref<RollingCorrelation[]>([])
  const topPairs = ref<TopCorrelationPair[]>([])
  const collinearityDiagnostics = ref<CollinearityDiagnostic[]>([])
  const redundancyAnalysis = ref<RedundancyAnalysis[]>([])
  
  // 筛选和配置
  const selectedFactors = ref<string[]>([])
  const analysisMethod = ref<'pearson' | 'spearman' | 'kendall'>('pearson')
  const startDate = ref<string>('')
  const endDate = ref<string>('')
  const windowSize = ref<number>(60)
  const minCorrelation = ref<number>(0.7)

  // 计算属性
  const filteredCorrelationMatrix = computed(() => {
    if (selectedFactors.value.length === 0) {
      return correlationMatrix.value
    }
    return correlationMatrix.value.filter(c =>
      selectedFactors.value.includes(c.factor1) || selectedFactors.value.includes(c.factor2)
    )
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

  async function calculateCorrelationMatrix(config: CorrelationAnalysisConfig) {
    loading.value = true
    try {
      const response = await http.post('/api/factor-correlation/matrix', {
        factors: config.factors,
        method: config.method || 'pearson',
        start_date: config.start_date,
        end_date: config.end_date,
        include_p_value: config.include_p_value !== false
      })

      let data = response?.data
      
      // 处理不同的响应格式
      if (data) {
        if (data.matrix && Array.isArray(data.matrix)) {
          correlationMatrix.value = data.matrix
        } else if (data.correlations && Array.isArray(data.correlations)) {
          correlationMatrix.value = data.correlations
        } else if (Array.isArray(data)) {
          correlationMatrix.value = data
        } else {
          correlationMatrix.value = []
        }
      } else {
        correlationMatrix.value = []
      }

      ElMessage.success('相关性矩阵计算完成')
      return correlationMatrix.value
    } catch (error: any) {
      console.error('计算相关性矩阵失败:', error)
      ElMessage.error('计算相关性矩阵失败: ' + (error?.message || '未知错误'))
      correlationMatrix.value = []
      throw error
    } finally {
      loading.value = false
    }
  }

  async function calculateRollingCorrelation(config: CorrelationAnalysisConfig) {
    loading.value = true
    try {
      const response = await http.post('/api/factor-correlation/rolling', {
        factors: config.factors,
        method: config.method || 'pearson',
        start_date: config.start_date,
        end_date: config.end_date,
        window_size: config.window_size || 60
      })

      let data = response?.data
      
      // 处理不同的响应格式
      if (data) {
        if (data.rolling && Array.isArray(data.rolling)) {
          rollingCorrelations.value = data.rolling
        } else if (data.correlations && Array.isArray(data.correlations)) {
          rollingCorrelations.value = data.correlations
        } else if (Array.isArray(data)) {
          rollingCorrelations.value = data
        } else {
          rollingCorrelations.value = []
        }
      } else {
        rollingCorrelations.value = []
      }

      ElMessage.success('滚动相关性计算完成')
      return rollingCorrelations.value
    } catch (error: any) {
      console.error('计算滚动相关性失败:', error)
      ElMessage.error('计算滚动相关性失败: ' + (error?.message || '未知错误'))
      rollingCorrelations.value = []
      throw error
    } finally {
      loading.value = false
    }
  }

  async function getTopCorrelationPairs(config: CorrelationAnalysisConfig) {
    loading.value = true
    try {
      const response = await http.post('/api/factor-correlation/top-pairs', {
        factors: config.factors,
        method: config.method || 'pearson',
        start_date: config.start_date,
        end_date: config.end_date,
        min_correlation: config.min_correlation || 0.7,
        top_n: 20
      })

      let data = response?.data
      
      // 处理不同的响应格式
      if (data) {
        if (data.pairs && Array.isArray(data.pairs)) {
          topPairs.value = data.pairs
        } else if (data.top_pairs && Array.isArray(data.top_pairs)) {
          topPairs.value = data.top_pairs
        } else if (Array.isArray(data)) {
          topPairs.value = data
        } else {
          topPairs.value = []
        }
      } else {
        topPairs.value = []
      }

      ElMessage.success('高相关性因子对分析完成')
      return topPairs.value
    } catch (error: any) {
      console.error('获取高相关性因子对失败:', error)
      ElMessage.error('获取高相关性因子对失败: ' + (error?.message || '未知错误'))
      topPairs.value = []
      throw error
    } finally {
      loading.value = false
    }
  }

  async function diagnoseCollinearity(factorList: string[]) {
    loading.value = true
    try {
      const response = await http.post('/api/factor-correlation/collinearity', {
        factors: factorList
      })

      let data = response?.data
      
      // 处理不同的响应格式
      if (data) {
        if (data.diagnostics && Array.isArray(data.diagnostics)) {
          collinearityDiagnostics.value = data.diagnostics
        } else if (data.collinearity && Array.isArray(data.collinearity)) {
          collinearityDiagnostics.value = data.collinearity
        } else if (Array.isArray(data)) {
          collinearityDiagnostics.value = data
        } else {
          collinearityDiagnostics.value = []
        }
      } else {
        collinearityDiagnostics.value = []
      }

      ElMessage.success('共线性诊断完成')
      return collinearityDiagnostics.value
    } catch (error: any) {
      console.error('共线性诊断失败:', error)
      ElMessage.error('共线性诊断失败: ' + (error?.message || '未知错误'))
      collinearityDiagnostics.value = []
      throw error
    } finally {
      loading.value = false
    }
  }

  async function analyzeRedundancy(factorList: string[]) {
    loading.value = true
    try {
      const response = await http.post('/api/factor-correlation/redundancy', {
        factors: factorList
      })

      let data = response?.data
      
      // 处理不同的响应格式
      if (data) {
        if (data.analysis && Array.isArray(data.analysis)) {
          redundancyAnalysis.value = data.analysis
        } else if (data.redundancy && Array.isArray(data.redundancy)) {
          redundancyAnalysis.value = data.redundancy
        } else if (Array.isArray(data)) {
          redundancyAnalysis.value = data
        } else {
          redundancyAnalysis.value = []
        }
      } else {
        redundancyAnalysis.value = []
      }

      ElMessage.success('冗余度分析完成')
      return redundancyAnalysis.value
    } catch (error: any) {
      console.error('冗余度分析失败:', error)
      ElMessage.error('冗余度分析失败: ' + (error?.message || '未知错误'))
      redundancyAnalysis.value = []
      throw error
    } finally {
      loading.value = false
    }
  }

  async function getAnalysisMethods() {
    try {
      const response = await http.get('/api/factor-correlation/methods')
      return response?.data || []
    } catch (error: any) {
      console.error('获取分析方法失败:', error)
      return []
    }
  }

  return {
    // 状态
    loading,
    factors,
    correlationMatrix,
    rollingCorrelations,
    topPairs,
    collinearityDiagnostics,
    redundancyAnalysis,
    selectedFactors,
    analysisMethod,
    startDate,
    endDate,
    windowSize,
    minCorrelation,
    
    // 计算属性
    filteredCorrelationMatrix,
    
    // 方法
    loadFactors,
    calculateCorrelationMatrix,
    calculateRollingCorrelation,
    getTopCorrelationPairs,
    diagnoseCollinearity,
    analyzeRedundancy,
    getAnalysisMethods
  }
}

