/**
 * 因子质量评估服务组合式函数
 * 提供因子质量评估、IC/IR分析、稳定性检验、前瞻性检验等功能
 */

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/api/http'
import { FactorLibraryApiService } from '../factorModelApiService'
import type { Factor } from '../types/factorModelTypes'

// 因子质量评估结果类型
export interface FactorQualityResult {
  factor_name: string
  ic_mean: number // IC均值
  ic_std: number // IC标准差
  ic_ir: number // IC信息比率
  rank_ic_mean: number // 排序IC均值
  rank_ic_ir: number // 排序IC信息比率
  turnover: number // 换手率
  stability_score: number // 稳定性得分
  look_ahead_score: number // 前瞻性得分
  quality_score: number // 综合质量得分
  layered_returns?: Array<{
    layer: number
    return: number
    sharpe: number
  }>
  ic_series?: Array<{
    date: string
    ic: number
    rank_ic: number
  }>
  created_at?: string
  updated_at?: string
}

export interface FactorQualityAssessmentParams {
  factor_name: string
  start_date?: string
  end_date?: string
  lookback_window?: number
  look_ahead_days?: number
  universe?: string[]
}

export function useFactorQuality() {
  // 状态
  const loading = ref(false)
  const qualityResults = ref<FactorQualityResult[]>([])
  const selectedResult = ref<FactorQualityResult | null>(null)
  const factors = ref<Factor[]>([])
  
  // 筛选和分页
  const keyword = ref('')
  const page = ref(1)
  const pageSize = ref(20)
  const total = ref(0)

  // 计算属性
  const filteredResults = computed(() => {
    let result = qualityResults.value

    // 关键词搜索
    if (keyword.value) {
      const k = keyword.value.toLowerCase()
      result = result.filter(r =>
        r.factor_name?.toLowerCase().includes(k)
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

  async function loadQualityResults() {
    loading.value = true
    try {
      // 调用因子质量评估API
      const response = await http.get('/api/factor-quality/quality', {
        params: {
          page: page.value,
          size: pageSize.value
        }
      })

      let data = response?.data
      
      // 处理不同的响应格式
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        if (data.items && Array.isArray(data.items)) {
          qualityResults.value = data.items
          total.value = data.total || data.items.length
        } else if (data.results && Array.isArray(data.results)) {
          qualityResults.value = data.results
          total.value = data.total || data.results.length
        } else if (data.data && Array.isArray(data.data)) {
          qualityResults.value = data.data
          total.value = data.total || data.data.length
        } else if (Array.isArray(data)) {
          qualityResults.value = data
          total.value = data.length
        } else {
          qualityResults.value = []
          total.value = 0
        }
      } else if (Array.isArray(data)) {
        qualityResults.value = data
        total.value = data.length
      } else {
        qualityResults.value = []
        total.value = 0
      }
    } catch (error: any) {
      console.error('加载因子质量评估结果失败:', error)
      ElMessage.error('加载因子质量评估结果失败: ' + (error?.message || '未知错误'))
      qualityResults.value = []
      total.value = 0
    } finally {
      loading.value = false
    }
  }

  async function assessFactorQuality(params: FactorQualityAssessmentParams) {
    loading.value = true
    try {
      const response = await http.post('/api/factor-quality/quality', params)
      const result = response?.data
      
      if (result) {
        ElMessage.success('因子质量评估完成')
        // 重新加载结果列表
        await loadQualityResults()
        return result
      }
      throw new Error('评估结果为空')
    } catch (error: any) {
      console.error('因子质量评估失败:', error)
      ElMessage.error('因子质量评估失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  async function getQualityDetail(factorName: string) {
    loading.value = true
    try {
      const response = await http.get(`/api/factor-quality/quality/${encodeURIComponent(factorName)}`)
      const result = response?.data
      
      if (result) {
        selectedResult.value = result
        return result
      }
      throw new Error('未找到评估结果')
    } catch (error: any) {
      console.error('获取因子质量详情失败:', error)
      ElMessage.error('获取因子质量详情失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  function handlePageChange(newPage: number) {
    page.value = newPage
    loadQualityResults()
  }

  function handleSizeChange(newSize: number) {
    pageSize.value = newSize
    page.value = 1
    loadQualityResults()
  }

  function handleSearch() {
    page.value = 1
    // 搜索是前端过滤，不需要重新加载
  }

  return {
    // 状态
    loading,
    qualityResults,
    selectedResult,
    factors,
    keyword,
    page,
    pageSize,
    total,
    
    // 计算属性
    filteredResults,
    paginatedResults,
    
    // 方法
    loadFactors,
    loadQualityResults,
    assessFactorQuality,
    getQualityDetail,
    handlePageChange,
    handleSizeChange,
    handleSearch
  }
}


