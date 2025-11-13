/**
 * 机器学习因子发现服务组合式函数
 * 提供自动化特征工程、搜索候选因子与模型择优等功能
 */

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/api/http'

// 发现的因子
export interface DiscoveredFactor {
  id: string
  name: string
  description: string
  formula?: string
  features: string[] // 使用的特征
  model_type: string // 模型类型
  performance: {
    ic_mean: number
    ic_ir: number
    sharpe_ratio: number
    max_drawdown: number
    return: number
  }
  importance_scores?: Record<string, number> // 特征重要性得分
  created_at: string
  status: 'discovering' | 'completed' | 'failed'
}

// 发现任务
export interface DiscoveryTask {
  id: string
  name: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  progress: number
  config: DiscoveryConfig
  discovered_factors: DiscoveredFactor[]
  start_time: string
  end_time?: string
  created_at: string
}

// 发现配置
export interface DiscoveryConfig {
  target_metric?: 'ic' | 'return' | 'sharpe' | 'ir'
  min_ic?: number
  min_sharpe?: number
  max_drawdown?: number
  feature_engineering?: {
    enabled: boolean
    methods?: string[] // 'polynomial', 'interaction', 'transformation', etc.
  }
  model_selection?: {
    enabled: boolean
    models?: string[] // 'linear', 'tree', 'neural_network', 'ensemble', etc.
  }
  search_strategy?: 'random' | 'grid' | 'bayesian' | 'evolutionary'
  max_candidates?: number
  max_iterations?: number
  universe?: string[]
  start_date?: string
  end_date?: string
}

export function useMlFactorDiscovery() {
  // 状态
  const loading = ref(false)
  const tasks = ref<DiscoveryTask[]>([])
  const discoveredFactors = ref<DiscoveredFactor[]>([])
  const selectedTask = ref<DiscoveryTask | null>(null)
  
  // 筛选和分页
  const keyword = ref('')
  const statusFilter = ref<string>('')
  const page = ref(1)
  const pageSize = ref(20)
  const total = ref(0)

  // 计算属性
  const filteredFactors = computed(() => {
    let result = discoveredFactors.value

    // 状态筛选
    if (statusFilter.value) {
      result = result.filter(f => f.status === statusFilter.value)
    }

    // 关键词搜索
    if (keyword.value) {
      const k = keyword.value.toLowerCase()
      result = result.filter(f =>
        f.name?.toLowerCase().includes(k) ||
        f.description?.toLowerCase().includes(k) ||
        f.model_type?.toLowerCase().includes(k) ||
        f.features?.some(feature => feature.toLowerCase().includes(k))
      )
    }

    return result
  })

  // 分页后的因子列表
  const paginatedFactors = computed(() => {
    const start = (page.value - 1) * pageSize.value
    const end = start + pageSize.value
    return filteredFactors.value.slice(start, end)
  })

  // 方法
  async function loadTasks() {
    loading.value = true
    try {
      const response = await http.get('/api/ml-discovery/tasks')
      let data = response?.data
      
      // 处理不同的响应格式
      if (data) {
        if (data.items && Array.isArray(data.items)) {
          tasks.value = data.items
        } else if (data.tasks && Array.isArray(data.tasks)) {
          tasks.value = data.tasks
        } else if (Array.isArray(data)) {
          tasks.value = data
        } else {
          tasks.value = []
        }
      } else {
        tasks.value = []
      }
    } catch (error: any) {
      console.error('加载发现任务失败:', error)
      ElMessage.error('加载发现任务失败: ' + (error?.message || '未知错误'))
      tasks.value = []
    } finally {
      loading.value = false
    }
  }

  async function loadDiscoveredFactors(taskId?: string) {
    loading.value = true
    try {
      const response = await http.get('/api/ml-discovery/discover', {
        params: {
          task_id: taskId,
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

  async function startDiscovery(config: DiscoveryConfig) {
    loading.value = true
    try {
      const response = await http.post('/api/ml-discovery/discover', config)
      const result = response?.data
      
      if (result) {
        ElMessage.success('因子发现任务已启动')
        await loadTasks()
        return result
      }
      throw new Error('任务创建失败')
    } catch (error: any) {
      console.error('启动因子发现失败:', error)
      ElMessage.error('启动因子发现失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  async function getTaskDetail(taskId: string) {
    try {
      const response = await http.get(`/api/ml-discovery/tasks/${encodeURIComponent(taskId)}`)
      const result = response?.data
      
      if (result) {
        selectedTask.value = result
        // 如果任务已完成，加载发现的因子
        if (result.status === 'completed' && result.discovered_factors) {
          discoveredFactors.value = result.discovered_factors
        }
        return result
      }
      throw new Error('未找到任务')
    } catch (error: any) {
      console.error('获取任务详情失败:', error)
      ElMessage.error('获取任务详情失败: ' + (error?.message || '未知错误'))
      throw error
    }
  }

  async function cancelTask(taskId: string) {
    try {
      const response = await http.post(`/api/ml-discovery/tasks/${encodeURIComponent(taskId)}/cancel`)
      ElMessage.success('任务已取消')
      await loadTasks()
      return response?.data
    } catch (error: any) {
      console.error('取消任务失败:', error)
      ElMessage.error('取消任务失败: ' + (error?.message || '未知错误'))
      throw error
    }
  }

  function handlePageChange(newPage: number) {
    page.value = newPage
    loadDiscoveredFactors()
  }

  function handleSizeChange(newSize: number) {
    pageSize.value = newSize
    page.value = 1
    loadDiscoveredFactors()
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
    tasks,
    discoveredFactors,
    selectedTask,
    keyword,
    statusFilter,
    page,
    pageSize,
    total,
    
    // 计算属性
    filteredFactors,
    paginatedFactors,
    
    // 方法
    loadTasks,
    loadDiscoveredFactors,
    startDiscovery,
    getTaskDetail,
    cancelTask,
    handlePageChange,
    handleSizeChange,
    handleSearch,
    handleStatusChange
  }
}


