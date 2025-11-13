/**
 * 智能因子选择服务组合式函数
 * 提供多目标筛选、稳定性与收益权衡的智能选择等功能
 */

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/api/http'
import { FactorLibraryApiService } from '../factorModelApiService'
import type { Factor } from '../types/factorModelTypes'

// 选择的因子
export interface SelectedFactor {
  factor_name: string
  score: number // 综合得分
  stability_score: number // 稳定性得分
  return_score: number // 收益得分
  ic_mean: number
  ic_ir: number
  sharpe_ratio: number
  max_drawdown: number
  correlation_with_others?: number // 与其他选中因子的相关性
  importance?: number // 重要性
}

// 选择结果
export interface SelectionResult {
  id: string
  name: string
  selected_factors: SelectedFactor[]
  selection_method: string
  metrics: {
    total_factors: number
    selected_count: number
    average_ic: number
    average_ir: number
    portfolio_sharpe: number
    portfolio_return: number
  }
  created_at: string
}

// 选择配置
export interface SelectionConfig {
  method?: 'greedy' | 'optimal_subset' | 'redundancy_removal' | 'multi_objective'
  candidate_factors?: string[] // 候选因子列表
  min_ic?: number
  min_ir?: number
  min_sharpe?: number
  max_drawdown?: number
  max_correlation?: number // 最大相关性阈值
  max_factors?: number // 最大选择因子数
  stability_weight?: number // 稳定性权重 (0-1)
  return_weight?: number // 收益权重 (0-1)
  objective?: 'maximize_return' | 'maximize_sharpe' | 'minimize_risk' | 'balanced'
  universe?: string[]
  start_date?: string
  end_date?: string
}

export function useFactorSelection() {
  // 状态
  const loading = ref(false)
  const factors = ref<Factor[]>([])
  const selectionResults = ref<SelectionResult[]>([])
  const selectedResult = ref<SelectionResult | null>(null)
  
  // 筛选和分页
  const keyword = ref('')
  const methodFilter = ref<string>('')
  const page = ref(1)
  const pageSize = ref(20)
  const total = ref(0)

  // 计算属性
  const filteredResults = computed(() => {
    let result = selectionResults.value

    // 方法筛选
    if (methodFilter.value) {
      result = result.filter(r => r.selection_method === methodFilter.value)
    }

    // 关键词搜索
    if (keyword.value) {
      const k = keyword.value.toLowerCase()
      result = result.filter(r =>
        r.name?.toLowerCase().includes(k) ||
        r.selection_method?.toLowerCase().includes(k) ||
        r.selected_factors?.some(f => f.factor_name?.toLowerCase().includes(k))
      )
    }

    return result
  })

  // 分页后的结果列表
  const paginatedResults = computed(() => {
    const start = (page.value - 1) * pageSize.value
    const end = start + pageSize.value
    return filteredResults.value.slice(start, end)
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

  async function loadSelectionResults() {
    loading.value = true
    try {
      const response = await http.get('/api/factor-selection/results', {
        params: {
          page: page.value,
          size: pageSize.value
        }
      })

      let data = response?.data
      
      // 处理不同的响应格式
      if (data) {
        if (data.items && Array.isArray(data.items)) {
          selectionResults.value = data.items
          total.value = data.total || data.items.length
        } else if (data.results && Array.isArray(data.results)) {
          selectionResults.value = data.results
          total.value = data.total || data.results.length
        } else if (Array.isArray(data)) {
          selectionResults.value = data
          total.value = data.length
        } else {
          selectionResults.value = []
          total.value = 0
        }
      } else {
        selectionResults.value = []
        total.value = 0
      }
    } catch (error: any) {
      console.error('加载选择结果失败:', error)
      ElMessage.error('加载选择结果失败: ' + (error?.message || '未知错误'))
      selectionResults.value = []
      total.value = 0
    } finally {
      loading.value = false
    }
  }

  async function selectFactors(config: SelectionConfig) {
    loading.value = true
    try {
      const response = await http.get('/api/factor-selection/select', {
        params: config
      })
      const result = response?.data
      
      if (result) {
        ElMessage.success('因子选择完成')
        // 重新加载结果列表
        await loadSelectionResults()
        return result
      }
      throw new Error('选择结果为空')
    } catch (error: any) {
      console.error('因子选择失败:', error)
      ElMessage.error('因子选择失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  async function getResultDetail(resultId: string) {
    try {
      const response = await http.get(`/api/factor-selection/results/${encodeURIComponent(resultId)}`)
      const result = response?.data
      
      if (result) {
        selectedResult.value = result
        return result
      }
      throw new Error('未找到选择结果')
    } catch (error: any) {
      console.error('获取选择结果详情失败:', error)
      ElMessage.error('获取选择结果详情失败: ' + (error?.message || '未知错误'))
      throw error
    }
  }

  function handlePageChange(newPage: number) {
    page.value = newPage
    loadSelectionResults()
  }

  function handleSizeChange(newSize: number) {
    pageSize.value = newSize
    page.value = 1
    loadSelectionResults()
  }

  function handleSearch() {
    page.value = 1
    // 搜索是前端过滤，不需要重新加载
  }

  function handleMethodChange() {
    page.value = 1
    // 方法筛选是前端过滤，不需要重新加载
  }

  return {
    // 状态
    loading,
    factors,
    selectionResults,
    selectedResult,
    keyword,
    methodFilter,
    page,
    pageSize,
    total,
    
    // 计算属性
    filteredResults,
    paginatedResults,
    
    // 方法
    loadFactors,
    loadSelectionResults,
    selectFactors,
    getResultDetail,
    handlePageChange,
    handleSizeChange,
    handleSearch,
    handleMethodChange
  }
}


