/**
 * 因子组合策略服务组合式函数
 * 提供多因子组合构建、权重优化与风险控制等功能
 */

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/api/http'
import { portfolioApi } from '@/modules/portfolio/portfolioApi'
import { FactorLibraryApiService } from '../factorModelApiService'
import type { Factor } from '../types/factorModelTypes'

// 因子组合策略
export interface FactorPortfolioStrategy {
  id: string
  name: string
  description?: string
  factors: Array<{
    factor_name: string
    weight: number
    exposure?: number
  }>
  total_weight: number
  risk_metrics?: {
    volatility?: number
    sharpe_ratio?: number
    max_drawdown?: number
    var_95?: number
  }
  status: 'active' | 'inactive' | 'optimizing' | 'error'
  created_at: string
  updated_at?: string
}

// 策略配置
export interface PortfolioStrategyConfig {
  name: string
  description?: string
  factors: Array<{
    factor_name: string
    initial_weight?: number
  }>
  optimization_method?: 'equal_weight' | 'risk_parity' | 'mean_variance' | 'black_litterman' | 'custom'
  constraints?: {
    min_weight?: number
    max_weight?: number
    max_factor_count?: number
    target_volatility?: number
    target_return?: number
  }
  risk_control?: {
    enabled: boolean
    max_single_factor_weight?: number
    max_sector_exposure?: number
    var_limit?: number
  }
  rebalance_frequency?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'none'
}

// 优化结果
export interface OptimizationResult {
  strategy_id: string
  factors: Array<{
    factor_name: string
    weight: number
    exposure: number
    contribution: number
  }>
  metrics: {
    expected_return: number
    volatility: number
    sharpe_ratio: number
    max_drawdown: number
    var_95: number
  }
  optimization_time: string
  status: 'success' | 'failed' | 'partial'
  message?: string
}

export function useFactorPortfolioStrategy() {
  // 状态
  const loading = ref(false)
  const factors = ref<Factor[]>([])
  const strategies = ref<FactorPortfolioStrategy[]>([])
  const selectedStrategy = ref<FactorPortfolioStrategy | null>(null)
  const optimizationResult = ref<OptimizationResult | null>(null)
  
  // 筛选和分页
  const keyword = ref('')
  const statusFilter = ref<string>('')
  const page = ref(1)
  const pageSize = ref(20)
  const total = ref(0)

  // 计算属性
  const filteredStrategies = computed(() => {
    let result = strategies.value

    // 状态筛选
    if (statusFilter.value) {
      result = result.filter(s => s.status === statusFilter.value)
    }

    // 关键词搜索
    if (keyword.value) {
      const k = keyword.value.toLowerCase()
      result = result.filter(s =>
        s.name?.toLowerCase().includes(k) ||
        s.description?.toLowerCase().includes(k) ||
        s.factors.some(f => f.factor_name?.toLowerCase().includes(k))
      )
    }

    return result
  })

  // 分页后的策略列表
  const paginatedStrategies = computed(() => {
    const start = (page.value - 1) * pageSize.value
    const end = start + pageSize.value
    return filteredStrategies.value.slice(start, end)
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

  async function loadStrategies() {
    loading.value = true
    try {
      const response = await http.get('/api/factor-portfolio-strategy/strategies', {
        params: {
          page: page.value,
          size: pageSize.value
        }
      })

      let data = response?.data
      
      // 处理不同的响应格式
      if (data) {
        if (data.items && Array.isArray(data.items)) {
          strategies.value = data.items
          total.value = data.total || data.items.length
        } else if (data.strategies && Array.isArray(data.strategies)) {
          strategies.value = data.strategies
          total.value = data.total || data.strategies.length
        } else if (Array.isArray(data)) {
          strategies.value = data
          total.value = data.length
        } else {
          strategies.value = []
          total.value = 0
        }
      } else {
        strategies.value = []
        total.value = 0
      }
    } catch (error: any) {
      console.error('加载因子组合策略失败:', error)
      ElMessage.error('加载因子组合策略失败: ' + (error?.message || '未知错误'))
      strategies.value = []
      total.value = 0
    } finally {
      loading.value = false
    }
  }

  async function createStrategy(config: PortfolioStrategyConfig) {
    loading.value = true
    try {
      const response = await http.post('/api/factor-portfolio-strategy/strategies', config)
      const result = response?.data
      
      if (result) {
        ElMessage.success('策略创建成功')
        await loadStrategies()
        return result
      }
      throw new Error('策略创建失败')
    } catch (error: any) {
      console.error('创建策略失败:', error)
      ElMessage.error('创建策略失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  async function updateStrategy(strategyId: string, config: Partial<PortfolioStrategyConfig>) {
    loading.value = true
    try {
      const response = await http.put(`/api/factor-portfolio-strategy/strategies/${encodeURIComponent(strategyId)}`, config)
      const result = response?.data
      
      if (result) {
        ElMessage.success('策略更新成功')
        await loadStrategies()
        return result
      }
      throw new Error('策略更新失败')
    } catch (error: any) {
      console.error('更新策略失败:', error)
      ElMessage.error('更新策略失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  async function deleteStrategy(strategyId: string) {
    loading.value = true
    try {
      await http.delete(`/api/factor-portfolio-strategy/strategies/${encodeURIComponent(strategyId)}`)
      ElMessage.success('策略删除成功')
      await loadStrategies()
    } catch (error: any) {
      console.error('删除策略失败:', error)
      ElMessage.error('删除策略失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  async function getStrategyDetail(strategyId: string) {
    try {
      const response = await http.get(`/api/factor-portfolio-strategy/strategies/${encodeURIComponent(strategyId)}`)
      const result = response?.data
      
      if (result) {
        selectedStrategy.value = result
        return result
      }
      throw new Error('未找到策略')
    } catch (error: any) {
      console.error('获取策略详情失败:', error)
      ElMessage.error('获取策略详情失败: ' + (error?.message || '未知错误'))
      throw error
    }
  }

  async function optimizeStrategy(strategyId: string, config?: Partial<PortfolioStrategyConfig>) {
    loading.value = true
    try {
      const response = await portfolioApi.runFactorPortfolio({
        strategy_id: strategyId,
        ...config
      })
      const result = response?.data
      
      if (result) {
        optimizationResult.value = result
        ElMessage.success('策略优化完成')
        await loadStrategies()
        return result
      }
      throw new Error('策略优化失败')
    } catch (error: any) {
      console.error('优化策略失败:', error)
      ElMessage.error('优化策略失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  async function getOptimizationMethods() {
    try {
      const response = await portfolioApi.getFactorPortfolioMethods()
      return response?.data || []
    } catch (error: any) {
      console.error('获取优化方法失败:', error)
      return []
    }
  }

  function handlePageChange(newPage: number) {
    page.value = newPage
    loadStrategies()
  }

  function handleSizeChange(newSize: number) {
    pageSize.value = newSize
    page.value = 1
    loadStrategies()
  }

  function handleSearch() {
    page.value = 1
    // 搜索是前端过滤，不需要重新加载
  }

  function handleStatusChange() {
    page.value = 1
    // 状态筛选是前端过滤，不需要重新加载
  }

  return {
    // 状态
    loading,
    factors,
    strategies,
    selectedStrategy,
    optimizationResult,
    keyword,
    statusFilter,
    page,
    pageSize,
    total,
    
    // 计算属性
    filteredStrategies,
    paginatedStrategies,
    
    // 方法
    loadFactors,
    loadStrategies,
    createStrategy,
    updateStrategy,
    deleteStrategy,
    getStrategyDetail,
    optimizeStrategy,
    getOptimizationMethods,
    handlePageChange,
    handleSizeChange,
    handleSearch,
    handleStatusChange
  }
}

