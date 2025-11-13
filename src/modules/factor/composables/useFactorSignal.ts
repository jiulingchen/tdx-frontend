/**
 * 因子信号生成服务组合式函数
 * 提供信号计算、去噪与延迟控制、产线出数等功能
 */

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/api/http'
import { FactorLibraryApiService } from '../factorModelApiService'
import type { Factor } from '../types/factorModelTypes'

// 因子信号
export interface FactorSignal {
  id: string
  signal_name: string
  factor_name: string
  signal_value: number
  normalized_value: number // 标准化后的信号值
  confidence: number // 信号置信度 (0-1)
  timestamp: string
  status: 'active' | 'inactive' | 'pending'
  denoised?: boolean // 是否已去噪
  latency_ms?: number // 延迟（毫秒）
}

// 信号配置
export interface SignalConfig {
  signal_name: string
  factor_name: string
  denoising?: {
    enabled: boolean
    method?: 'moving_average' | 'kalman_filter' | 'wavelet' | 'none'
    window_size?: number
  }
  normalization?: {
    enabled: boolean
    method?: 'z_score' | 'min_max' | 'rank' | 'none'
  }
  latency_control?: {
    enabled: boolean
    max_latency_ms?: number
    priority?: 'low' | 'medium' | 'high'
  }
  output?: {
    enabled: boolean
    format?: 'json' | 'csv' | 'binary'
    destination?: string
    frequency?: 'realtime' | 'daily' | 'weekly'
  }
  thresholds?: {
    min_value?: number
    max_value?: number
    min_confidence?: number
  }
}

// 信号生成任务
export interface SignalGenerationTask {
  id: string
  name: string
  status: 'running' | 'completed' | 'failed' | 'paused'
  config: SignalConfig
  signals_generated: number
  start_time: string
  end_time?: string
  created_at: string
}

export function useFactorSignal() {
  // 状态
  const loading = ref(false)
  const factors = ref<Factor[]>([])
  const signals = ref<FactorSignal[]>([])
  const tasks = ref<SignalGenerationTask[]>([])
  const selectedTask = ref<SignalGenerationTask | null>(null)
  
  // 筛选和分页
  const keyword = ref('')
  const factorFilter = ref<string>('')
  const statusFilter = ref<string>('')
  const page = ref(1)
  const pageSize = ref(20)
  const total = ref(0)

  // 计算属性
  const filteredSignals = computed(() => {
    let result = signals.value

    // 因子筛选
    if (factorFilter.value) {
      result = result.filter(s => s.factor_name === factorFilter.value)
    }

    // 状态筛选
    if (statusFilter.value) {
      result = result.filter(s => s.status === statusFilter.value)
    }

    // 关键词搜索
    if (keyword.value) {
      const k = keyword.value.toLowerCase()
      result = result.filter(s =>
        s.signal_name?.toLowerCase().includes(k) ||
        s.factor_name?.toLowerCase().includes(k)
      )
    }

    return result
  })

  // 分页后的信号列表
  const paginatedSignals = computed(() => {
    const start = (page.value - 1) * pageSize.value
    const end = start + pageSize.value
    return filteredSignals.value.slice(start, end)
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

  async function loadSignals() {
    loading.value = true
    try {
      const response = await http.get('/api/factor-signal/signals', {
        params: {
          page: page.value,
          size: pageSize.value
        }
      })

      let data = response?.data
      
      // 处理不同的响应格式
      if (data) {
        if (data.items && Array.isArray(data.items)) {
          signals.value = data.items
          total.value = data.total || data.items.length
        } else if (data.signals && Array.isArray(data.signals)) {
          signals.value = data.signals
          total.value = data.total || data.signals.length
        } else if (Array.isArray(data)) {
          signals.value = data
          total.value = data.length
        } else {
          signals.value = []
          total.value = 0
        }
      } else {
        signals.value = []
        total.value = 0
      }
    } catch (error: any) {
      console.error('加载因子信号失败:', error)
      ElMessage.error('加载因子信号失败: ' + (error?.message || '未知错误'))
      signals.value = []
      total.value = 0
    } finally {
      loading.value = false
    }
  }

  async function loadTasks() {
    loading.value = true
    try {
      const response = await http.get('/api/factor-signal/tasks')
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
      console.error('加载信号生成任务失败:', error)
      ElMessage.error('加载信号生成任务失败: ' + (error?.message || '未知错误'))
      tasks.value = []
    } finally {
      loading.value = false
    }
  }

  async function generateSignal(config: SignalConfig) {
    loading.value = true
    try {
      const response = await http.post('/api/factor-signal/generate', config)
      const result = response?.data
      
      if (result) {
        ElMessage.success('信号生成任务已启动')
        await loadTasks()
        return result
      }
      throw new Error('任务创建失败')
    } catch (error: any) {
      console.error('启动信号生成失败:', error)
      ElMessage.error('启动信号生成失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  async function getTaskDetail(taskId: string) {
    try {
      const response = await http.get(`/api/factor-signal/tasks/${encodeURIComponent(taskId)}`)
      const result = response?.data
      
      if (result) {
        selectedTask.value = result
        // 如果任务有生成的信号，加载它们
        if (result.signals) {
          signals.value = result.signals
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

  async function pauseTask(taskId: string) {
    try {
      const response = await http.post(`/api/factor-signal/tasks/${encodeURIComponent(taskId)}/pause`)
      ElMessage.success('任务已暂停')
      await loadTasks()
      return response?.data
    } catch (error: any) {
      console.error('暂停任务失败:', error)
      ElMessage.error('暂停任务失败: ' + (error?.message || '未知错误'))
      throw error
    }
  }

  async function resumeTask(taskId: string) {
    try {
      const response = await http.post(`/api/factor-signal/tasks/${encodeURIComponent(taskId)}/resume`)
      ElMessage.success('任务已恢复')
      await loadTasks()
      return response?.data
    } catch (error: any) {
      console.error('恢复任务失败:', error)
      ElMessage.error('恢复任务失败: ' + (error?.message || '未知错误'))
      throw error
    }
  }

  function handlePageChange(newPage: number) {
    page.value = newPage
    loadSignals()
  }

  function handleSizeChange(newSize: number) {
    pageSize.value = newSize
    page.value = 1
    loadSignals()
  }

  function handleSearch() {
    page.value = 1
    // 搜索是前端过滤，不需要重新加载
  }

  function handleFactorChange() {
    page.value = 1
    // 因子筛选是前端过滤，不需要重新加载
  }

  function handleStatusChange() {
    page.value = 1
    // 状态筛选是前端过滤，不需要重新加载
  }

  return {
    // 状态
    loading,
    factors,
    signals,
    tasks,
    selectedTask,
    keyword,
    factorFilter,
    statusFilter,
    page,
    pageSize,
    total,
    
    // 计算属性
    filteredSignals,
    paginatedSignals,
    
    // 方法
    loadFactors,
    loadSignals,
    loadTasks,
    generateSignal,
    getTaskDetail,
    pauseTask,
    resumeTask,
    handlePageChange,
    handleSizeChange,
    handleSearch,
    handleFactorChange,
    handleStatusChange
  }
}


