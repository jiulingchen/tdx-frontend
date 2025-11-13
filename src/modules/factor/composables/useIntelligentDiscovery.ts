/**
 * 智能因子发现系统组合式函数
 * 提供端到端因子发现、评估与上线的自动流水线等功能
 */

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/api/http'
import { FactorLibraryApiService } from '../factorModelApiService'
import type { Factor } from '../types/factorModelTypes'

// 发现流水线阶段
export type PipelineStage = 'discovery' | 'evaluation' | 'validation' | 'deployment' | 'completed' | 'failed'

// 发现的因子
export interface DiscoveredFactor {
  id: string
  name: string
  description: string
  formula?: string
  features: string[]
  model_type: string
  stage: PipelineStage
  performance: {
    ic_mean: number
    ic_ir: number
    sharpe_ratio: number
    max_drawdown: number
    return: number
  }
  evaluation_score?: number
  validation_status?: 'passed' | 'failed' | 'pending'
  deployment_status?: 'deployed' | 'pending' | 'failed'
  created_at: string
  updated_at: string
}

// 发现流水线
export interface DiscoveryPipeline {
  id: string
  name: string
  status: 'running' | 'completed' | 'failed' | 'paused'
  current_stage: PipelineStage
  progress: number
  discovered_factors: DiscoveredFactor[]
  config: PipelineConfig
  start_time: string
  end_time?: string
  created_at: string
}

// 流水线配置
export interface PipelineConfig {
  name: string
  discovery?: {
    enabled: boolean
    methods?: string[] // 'ml', 'genetic', 'reinforcement', etc.
    max_candidates?: number
    max_iterations?: number
  }
  evaluation?: {
    enabled: boolean
    metrics?: string[] // 'ic', 'ir', 'sharpe', 'return', etc.
    min_score?: number
  }
  validation?: {
    enabled: boolean
    out_of_sample?: boolean
    walk_forward?: boolean
    min_periods?: number
  }
  deployment?: {
    enabled: boolean
    auto_deploy?: boolean
    min_score?: number
  }
  universe?: string[]
  start_date?: string
  end_date?: string
}

export function useIntelligentDiscovery() {
  // 状态
  const loading = ref(false)
  const factors = ref<Factor[]>([])
  const pipelines = ref<DiscoveryPipeline[]>([])
  const selectedPipeline = ref<DiscoveryPipeline | null>(null)
  const discoveredFactors = ref<DiscoveredFactor[]>([])
  
  // 筛选和分页
  const keyword = ref('')
  const statusFilter = ref<string>('')
  const stageFilter = ref<string>('')
  const page = ref(1)
  const pageSize = ref(20)
  const total = ref(0)

  // 计算属性
  const filteredPipelines = computed(() => {
    let result = pipelines.value

    // 状态筛选
    if (statusFilter.value) {
      result = result.filter(p => p.status === statusFilter.value)
    }

    // 关键词搜索
    if (keyword.value) {
      const k = keyword.value.toLowerCase()
      result = result.filter(p =>
        p.name?.toLowerCase().includes(k) ||
        p.discovered_factors?.some(f => f.name?.toLowerCase().includes(k))
      )
    }

    return result
  })

  const filteredFactors = computed(() => {
    let result = discoveredFactors.value

    // 阶段筛选
    if (stageFilter.value) {
      result = result.filter(f => f.stage === stageFilter.value)
    }

    // 关键词搜索
    if (keyword.value) {
      const k = keyword.value.toLowerCase()
      result = result.filter(f =>
        f.name?.toLowerCase().includes(k) ||
        f.description?.toLowerCase().includes(k) ||
        f.model_type?.toLowerCase().includes(k)
      )
    }

    return result
  })

  // 分页后的列表
  const paginatedPipelines = computed(() => {
    const start = (page.value - 1) * pageSize.value
    const end = start + pageSize.value
    return filteredPipelines.value.slice(start, end)
  })

  const paginatedFactors = computed(() => {
    const start = (page.value - 1) * pageSize.value
    const end = start + pageSize.value
    return filteredFactors.value.slice(start, end)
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

  async function loadPipelines() {
    loading.value = true
    try {
      const response = await http.get('/api/intelligent-discovery/pipelines', {
        params: {
          page: page.value,
          size: pageSize.value
        }
      })

      let data = response?.data
      
      // 处理不同的响应格式
      if (data) {
        if (data.items && Array.isArray(data.items)) {
          pipelines.value = data.items
          total.value = data.total || data.items.length
        } else if (data.pipelines && Array.isArray(data.pipelines)) {
          pipelines.value = data.pipelines
          total.value = data.total || data.pipelines.length
        } else if (Array.isArray(data)) {
          pipelines.value = data
          total.value = data.length
        } else {
          pipelines.value = []
          total.value = 0
        }
      } else {
        pipelines.value = []
        total.value = 0
      }
    } catch (error: any) {
      console.error('加载发现流水线失败:', error)
      ElMessage.error('加载发现流水线失败: ' + (error?.message || '未知错误'))
      pipelines.value = []
      total.value = 0
    } finally {
      loading.value = false
    }
  }

  async function loadDiscoveredFactors(pipelineId?: string) {
    loading.value = true
    try {
      const response = await http.get('/api/intelligent-discovery/discover', {
        params: {
          pipeline_id: pipelineId,
          page: page.value,
          size: pageSize.value
        }
      })

      let data = response?.data
      
      // 处理不同的响应格式
      if (data) {
        if (data.items && Array.isArray(data.items)) {
          discoveredFactors.value = data.items
          total.value = data.total || data.items.length
        } else if (data.factors && Array.isArray(data.factors)) {
          discoveredFactors.value = data.factors
          total.value = data.total || data.factors.length
        } else if (Array.isArray(data)) {
          discoveredFactors.value = data
          total.value = data.length
        } else {
          discoveredFactors.value = []
          total.value = 0
        }
      } else {
        discoveredFactors.value = []
        total.value = 0
      }
    } catch (error: any) {
      console.error('加载发现的因子失败:', error)
      ElMessage.error('加载发现的因子失败: ' + (error?.message || '未知错误'))
      discoveredFactors.value = []
      total.value = 0
    } finally {
      loading.value = false
    }
  }

  async function startPipeline(config: PipelineConfig) {
    loading.value = true
    try {
      const response = await http.post('/api/intelligent-discovery/discover', config)
      const result = response?.data
      
      if (result) {
        ElMessage.success('发现流水线已启动')
        await loadPipelines()
        return result
      }
      throw new Error('流水线启动失败')
    } catch (error: any) {
      console.error('启动发现流水线失败:', error)
      ElMessage.error('启动发现流水线失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  async function getPipelineDetail(pipelineId: string) {
    try {
      const response = await http.get(`/api/intelligent-discovery/pipelines/${encodeURIComponent(pipelineId)}`)
      const result = response?.data
      
      if (result) {
        selectedPipeline.value = result
        // 如果流水线有发现的因子，加载它们
        if (result.discovered_factors) {
          discoveredFactors.value = result.discovered_factors
        }
        return result
      }
      throw new Error('未找到流水线')
    } catch (error: any) {
      console.error('获取流水线详情失败:', error)
      ElMessage.error('获取流水线详情失败: ' + (error?.message || '未知错误'))
      throw error
    }
  }

  async function pausePipeline(pipelineId: string) {
    try {
      const response = await http.post(`/api/intelligent-discovery/pipelines/${encodeURIComponent(pipelineId)}/pause`)
      ElMessage.success('流水线已暂停')
      await loadPipelines()
      return response?.data
    } catch (error: any) {
      console.error('暂停流水线失败:', error)
      ElMessage.error('暂停流水线失败: ' + (error?.message || '未知错误'))
      throw error
    }
  }

  async function resumePipeline(pipelineId: string) {
    try {
      const response = await http.post(`/api/intelligent-discovery/pipelines/${encodeURIComponent(pipelineId)}/resume`)
      ElMessage.success('流水线已恢复')
      await loadPipelines()
      return response?.data
    } catch (error: any) {
      console.error('恢复流水线失败:', error)
      ElMessage.error('恢复流水线失败: ' + (error?.message || '未知错误'))
      throw error
    }
  }

  function handlePageChange(newPage: number) {
    page.value = newPage
    loadPipelines()
  }

  function handleSizeChange(newSize: number) {
    pageSize.value = newSize
    page.value = 1
    loadPipelines()
  }

  function handleSearch() {
    page.value = 1
    // 搜索是前端过滤，不需要重新加载
  }

  function handleStatusChange() {
    page.value = 1
    // 状态筛选是前端过滤，不需要重新加载
  }

  function handleStageChange() {
    page.value = 1
    // 阶段筛选是前端过滤，不需要重新加载
  }

  return {
    // 状态
    loading,
    factors,
    pipelines,
    selectedPipeline,
    discoveredFactors,
    keyword,
    statusFilter,
    stageFilter,
    page,
    pageSize,
    total,
    
    // 计算属性
    filteredPipelines,
    filteredFactors,
    paginatedPipelines,
    paginatedFactors,
    
    // 方法
    loadFactors,
    loadPipelines,
    loadDiscoveredFactors,
    startPipeline,
    getPipelineDetail,
    pausePipeline,
    resumePipeline,
    handlePageChange,
    handleSizeChange,
    handleSearch,
    handleStatusChange,
    handleStageChange
  }
}


