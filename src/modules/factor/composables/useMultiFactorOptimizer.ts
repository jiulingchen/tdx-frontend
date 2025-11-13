/**
 * 多因子模型优化服务组合式函数
 * 提供目标约束下的权重与参数全局优化等功能
 */

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/api/http'
import { FactorLibraryApiService } from '../factorModelApiService'
import type { Factor } from '../types/factorModelTypes'

// 优化任务
export interface OptimizationTask {
  id: string
  name: string
  description?: string
  factors: Array<{
    factor_name: string
    initial_weight?: number
    min_weight?: number
    max_weight?: number
  }>
  objective: 'maximize_sharpe' | 'minimize_volatility' | 'maximize_return' | 'minimize_var' | 'custom'
  constraints: {
    min_total_weight?: number
    max_total_weight?: number
    target_return?: number
    target_volatility?: number
    max_single_factor_weight?: number
    max_sector_exposure?: number
  }
  optimization_method: 'gradient_descent' | 'genetic_algorithm' | 'particle_swarm' | 'simulated_annealing' | 'bayesian_optimization'
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled'
  progress?: number
  created_at: string
  started_at?: string
  completed_at?: string
  error_message?: string
}

// 优化结果
export interface OptimizationResult {
  task_id: string
  factors: Array<{
    factor_name: string
    optimized_weight: number
    initial_weight?: number
    contribution: number
    exposure: number
  }>
  metrics: {
    expected_return: number
    volatility: number
    sharpe_ratio: number
    max_drawdown: number
    var_95: number
    information_ratio?: number
    tracking_error?: number
  }
  constraints_satisfied: boolean
  optimization_time: number // 秒
  iterations: number
  convergence: boolean
  created_at: string
}

// 优化配置
export interface OptimizationConfig {
  name: string
  description?: string
  factors: Array<{
    factor_name: string
    initial_weight?: number
    min_weight?: number
    max_weight?: number
  }>
  objective: 'maximize_sharpe' | 'minimize_volatility' | 'maximize_return' | 'minimize_var' | 'custom'
  constraints: {
    min_total_weight?: number
    max_total_weight?: number
    target_return?: number
    target_volatility?: number
    max_single_factor_weight?: number
    max_sector_exposure?: number
  }
  optimization_method: 'gradient_descent' | 'genetic_algorithm' | 'particle_swarm' | 'simulated_annealing' | 'bayesian_optimization'
  parameters?: {
    max_iterations?: number
    tolerance?: number
    learning_rate?: number
    population_size?: number
    mutation_rate?: number
  }
}

export function useMultiFactorOptimizer() {
  // 状态
  const loading = ref(false)
  const factors = ref<Factor[]>([])
  const tasks = ref<OptimizationTask[]>([])
  const selectedTask = ref<OptimizationTask | null>(null)
  const optimizationResult = ref<OptimizationResult | null>(null)
  
  // 筛选和分页
  const keyword = ref('')
  const statusFilter = ref<string>('')
  const methodFilter = ref<string>('')
  const page = ref(1)
  const pageSize = ref(20)
  const total = ref(0)

  // 计算属性
  const filteredTasks = computed(() => {
    let result = tasks.value

    // 状态筛选
    if (statusFilter.value) {
      result = result.filter(t => t.status === statusFilter.value)
    }

    // 方法筛选
    if (methodFilter.value) {
      result = result.filter(t => t.optimization_method === methodFilter.value)
    }

    // 关键词搜索
    if (keyword.value) {
      const k = keyword.value.toLowerCase()
      result = result.filter(t =>
        t.name?.toLowerCase().includes(k) ||
        t.description?.toLowerCase().includes(k) ||
        t.factors.some(f => f.factor_name?.toLowerCase().includes(k))
      )
    }

    return result
  })

  // 分页后的任务列表
  const paginatedTasks = computed(() => {
    const start = (page.value - 1) * pageSize.value
    const end = start + pageSize.value
    return filteredTasks.value.slice(start, end)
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

  async function loadTasks() {
    loading.value = true
    try {
      const response = await http.get('/api/multi-factor-optimizer/tasks', {
        params: {
          page: page.value,
          size: pageSize.value
        }
      })

      let data = response?.data
      
      // 处理不同的响应格式
      if (data) {
        if (data.items && Array.isArray(data.items)) {
          tasks.value = data.items
          total.value = data.total || data.items.length
        } else if (data.tasks && Array.isArray(data.tasks)) {
          tasks.value = data.tasks
          total.value = data.total || data.tasks.length
        } else if (Array.isArray(data)) {
          tasks.value = data
          total.value = data.length
        } else {
          tasks.value = []
          total.value = 0
        }
      } else {
        tasks.value = []
        total.value = 0
      }
    } catch (error: any) {
      console.error('加载优化任务失败:', error)
      ElMessage.error('加载优化任务失败: ' + (error?.message || '未知错误'))
      tasks.value = []
      total.value = 0
    } finally {
      loading.value = false
    }
  }

  async function createOptimizationTask(config: OptimizationConfig) {
    loading.value = true
    try {
      const response = await http.post('/api/multi-factor-optimizer/tasks', config)
      const result = response?.data
      
      if (result) {
        ElMessage.success('优化任务创建成功')
        await loadTasks()
        return result
      }
      throw new Error('任务创建失败')
    } catch (error: any) {
      console.error('创建优化任务失败:', error)
      ElMessage.error('创建优化任务失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  async function getTaskDetail(taskId: string) {
    try {
      const response = await http.get(`/api/multi-factor-optimizer/tasks/${encodeURIComponent(taskId)}`)
      const result = response?.data
      
      if (result) {
        selectedTask.value = result
        // 如果任务有优化结果，加载它
        if (result.result) {
          optimizationResult.value = result.result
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

  async function getOptimizationResult(taskId: string) {
    try {
      const response = await http.get(`/api/multi-factor-optimizer/tasks/${encodeURIComponent(taskId)}/result`)
      const result = response?.data
      
      if (result) {
        optimizationResult.value = result
        return result
      }
      throw new Error('未找到优化结果')
    } catch (error: any) {
      console.error('获取优化结果失败:', error)
      ElMessage.error('获取优化结果失败: ' + (error?.message || '未知错误'))
      throw error
    }
  }

  async function cancelTask(taskId: string) {
    try {
      const response = await http.post(`/api/multi-factor-optimizer/tasks/${encodeURIComponent(taskId)}/cancel`)
      ElMessage.success('任务已取消')
      await loadTasks()
      return response?.data
    } catch (error: any) {
      console.error('取消任务失败:', error)
      ElMessage.error('取消任务失败: ' + (error?.message || '未知错误'))
      throw error
    }
  }

  async function deleteTask(taskId: string) {
    loading.value = true
    try {
      await http.delete(`/api/multi-factor-optimizer/tasks/${encodeURIComponent(taskId)}`)
      ElMessage.success('任务删除成功')
      await loadTasks()
    } catch (error: any) {
      console.error('删除任务失败:', error)
      ElMessage.error('删除任务失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  function handlePageChange(newPage: number) {
    page.value = newPage
    loadTasks()
  }

  function handleSizeChange(newSize: number) {
    pageSize.value = newSize
    page.value = 1
    loadTasks()
  }

  function handleSearch() {
    page.value = 1
    // 搜索是前端过滤，不需要重新加载
  }

  function handleStatusChange() {
    page.value = 1
    // 状态筛选是前端过滤，不需要重新加载
  }

  function handleMethodChange() {
    page.value = 1
    // 方法筛选是前端过滤，不需要重新加载
  }

  return {
    // 状态
    loading,
    factors,
    tasks,
    selectedTask,
    optimizationResult,
    keyword,
    statusFilter,
    methodFilter,
    page,
    pageSize,
    total,
    
    // 计算属性
    filteredTasks,
    paginatedTasks,
    
    // 方法
    loadFactors,
    loadTasks,
    createOptimizationTask,
    getTaskDetail,
    getOptimizationResult,
    cancelTask,
    deleteTask,
    handlePageChange,
    handleSizeChange,
    handleSearch,
    handleStatusChange,
    handleMethodChange
  }
}

