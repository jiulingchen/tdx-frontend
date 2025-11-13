/**
 * 自适应因子模型服务组合式函数
 * 提供随市场状态自适应的因子权重与参数更新等功能
 */

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/api/http'
import { FactorLibraryApiService } from '../factorModelApiService'
import type { Factor } from '../types/factorModelTypes'

// 因子权重
export interface FactorWeight {
  factor_name: string
  weight: number
  previous_weight?: number
  weight_change?: number
  importance: number
}

// 市场状态
export interface MarketState {
  state: string // 'bull' | 'bear' | 'volatile' | 'stable'
  volatility: number
  trend: number
  liquidity: number
  timestamp: string
}

// 自适应模型
export interface AdaptiveModel {
  id: string
  name: string
  status: 'active' | 'inactive' | 'training'
  factors: FactorWeight[]
  market_state: MarketState
  performance: {
    ic_mean: number
    ic_ir: number
    sharpe_ratio: number
    return: number
    max_drawdown: number
  }
  update_frequency: string // 'daily' | 'weekly' | 'monthly'
  last_update: string
  next_update: string
  created_at: string
}

// 模型配置
export interface AdaptiveModelConfig {
  name: string
  factors: string[] // 因子名称列表
  update_frequency?: 'daily' | 'weekly' | 'monthly'
  market_state_detection?: {
    enabled: boolean
    method?: 'volatility' | 'trend' | 'hybrid'
    thresholds?: {
      volatility_high?: number
      volatility_low?: number
      trend_bull?: number
      trend_bear?: number
    }
  }
  weight_adjustment?: {
    enabled: boolean
    method?: 'linear' | 'exponential' | 'adaptive'
    sensitivity?: number // 0-1
  }
  rebalancing?: {
    enabled: boolean
    threshold?: number // 权重变化阈值
    min_weight?: number
    max_weight?: number
  }
  universe?: string[]
  start_date?: string
  end_date?: string
}

export function useAdaptiveModel() {
  // 状态
  const loading = ref(false)
  const factors = ref<Factor[]>([])
  const models = ref<AdaptiveModel[]>([])
  const selectedModel = ref<AdaptiveModel | null>(null)
  
  // 筛选和分页
  const keyword = ref('')
  const statusFilter = ref<string>('')
  const page = ref(1)
  const pageSize = ref(20)
  const total = ref(0)

  // 计算属性
  const filteredModels = computed(() => {
    let result = models.value

    // 状态筛选
    if (statusFilter.value) {
      result = result.filter(m => m.status === statusFilter.value)
    }

    // 关键词搜索
    if (keyword.value) {
      const k = keyword.value.toLowerCase()
      result = result.filter(m =>
        m.name?.toLowerCase().includes(k) ||
        m.factors?.some(f => f.factor_name?.toLowerCase().includes(k))
      )
    }

    return result
  })

  // 分页后的模型列表
  const paginatedModels = computed(() => {
    const start = (page.value - 1) * pageSize.value
    const end = start + pageSize.value
    return filteredModels.value.slice(start, end)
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

  async function loadModels() {
    loading.value = true
    try {
      const response = await http.get('/api/adaptive-model/models', {
        params: {
          page: page.value,
          size: pageSize.value
        }
      })

      let data = response?.data
      
      // 处理不同的响应格式
      if (data) {
        if (data.items && Array.isArray(data.items)) {
          models.value = data.items
          total.value = data.total || data.items.length
        } else if (data.models && Array.isArray(data.models)) {
          models.value = data.models
          total.value = data.total || data.models.length
        } else if (Array.isArray(data)) {
          models.value = data
          total.value = data.length
        } else {
          models.value = []
          total.value = 0
        }
      } else {
        models.value = []
        total.value = 0
      }
    } catch (error: any) {
      console.error('加载自适应模型失败:', error)
      ElMessage.error('加载自适应模型失败: ' + (error?.message || '未知错误'))
      models.value = []
      total.value = 0
    } finally {
      loading.value = false
    }
  }

  async function getModel(modelId?: string) {
    loading.value = true
    try {
      const response = await http.get('/api/adaptive-model/model', {
        params: modelId ? { id: modelId } : {}
      })
      const result = response?.data
      
      if (result) {
        selectedModel.value = result
        return result
      }
      throw new Error('未找到模型')
    } catch (error: any) {
      console.error('获取模型失败:', error)
      ElMessage.error('获取模型失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  async function createModel(config: AdaptiveModelConfig) {
    loading.value = true
    try {
      const response = await http.post('/api/adaptive-model/models', config)
      const result = response?.data
      
      if (result) {
        ElMessage.success('自适应模型已创建')
        await loadModels()
        return result
      }
      throw new Error('模型创建失败')
    } catch (error: any) {
      console.error('创建模型失败:', error)
      ElMessage.error('创建模型失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  async function updateModel(modelId: string, config: Partial<AdaptiveModelConfig>) {
    loading.value = true
    try {
      const response = await http.put(`/api/adaptive-model/models/${encodeURIComponent(modelId)}`, config)
      const result = response?.data
      
      if (result) {
        ElMessage.success('模型已更新')
        await loadModels()
        return result
      }
      throw new Error('模型更新失败')
    } catch (error: any) {
      console.error('更新模型失败:', error)
      ElMessage.error('更新模型失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  async function triggerUpdate(modelId: string) {
    loading.value = true
    try {
      const response = await http.post(`/api/adaptive-model/models/${encodeURIComponent(modelId)}/update`)
      const result = response?.data
      
      if (result) {
        ElMessage.success('模型更新已触发')
        await loadModels()
        return result
      }
      throw new Error('更新触发失败')
    } catch (error: any) {
      console.error('触发模型更新失败:', error)
      ElMessage.error('触发模型更新失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  function handlePageChange(newPage: number) {
    page.value = newPage
    loadModels()
  }

  function handleSizeChange(newSize: number) {
    pageSize.value = newSize
    page.value = 1
    loadModels()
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
    models,
    selectedModel,
    keyword,
    statusFilter,
    page,
    pageSize,
    total,
    
    // 计算属性
    filteredModels,
    paginatedModels,
    
    // 方法
    loadFactors,
    loadModels,
    getModel,
    createModel,
    updateModel,
    triggerUpdate,
    handlePageChange,
    handleSizeChange,
    handleSearch,
    handleStatusChange
  }
}


