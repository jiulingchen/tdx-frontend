/**
 * 性能监控服务组合式函数
 * 提供计算任务性能指标、GPU利用率、队列延迟与SLA告警等功能
 */

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/api/http'

// 性能指标
export interface PerformanceMetrics {
  compute_jobs: {
    total: number
    running: number
    queued: number
    completed: number
    failed: number
    average_duration: number // 平均执行时长（秒）
  }
  gpu_utilization: {
    total_gpus: number
    used_gpus: number
    utilization_rate: number // GPU利用率（0-1）
    memory_usage: number // 内存使用率（0-1）
    temperature: number // 温度（摄氏度）
  }
  queue_latency: {
    average_wait_time: number // 平均等待时间（秒）
    max_wait_time: number // 最大等待时间（秒）
    queue_length: number // 队列长度
    processing_rate: number // 处理速率（任务/秒）
  }
  sla_alerts: Array<{
    id: string
    type: 'warning' | 'error' | 'critical'
    message: string
    metric: string
    threshold: number
    current_value: number
    timestamp: string
  }>
  timestamp?: string
}

// 任务详情
export interface ComputeJob {
  id: string
  name: string
  status: 'running' | 'queued' | 'completed' | 'failed'
  start_time: string
  end_time?: string
  duration?: number
  gpu_usage?: number
  memory_usage?: number
  progress?: number
  factor_name?: string
  job_type?: string
}

// 性能监控配置
export interface PerformanceMonitorConfig {
  refresh_interval?: number // 刷新间隔（秒）
  alert_thresholds?: {
    gpu_utilization?: number
    queue_latency?: number
    job_failure_rate?: number
  }
}

export function usePerformanceMonitor() {
  // 状态
  const loading = ref(false)
  const metrics = ref<PerformanceMetrics | null>(null)
  const jobs = ref<ComputeJob[]>([])
  
  // 筛选和分页
  const keyword = ref('')
  const statusFilter = ref<string>('')
  const page = ref(1)
  const pageSize = ref(20)
  const total = ref(0)

  // 计算属性
  const filteredJobs = computed(() => {
    let result = jobs.value

    // 状态筛选
    if (statusFilter.value) {
      result = result.filter(j => j.status === statusFilter.value)
    }

    // 关键词搜索
    if (keyword.value) {
      const k = keyword.value.toLowerCase()
      result = result.filter(j =>
        j.name?.toLowerCase().includes(k) ||
        j.factor_name?.toLowerCase().includes(k) ||
        j.job_type?.toLowerCase().includes(k) ||
        j.id?.toLowerCase().includes(k)
      )
    }

    return result
  })

  // 分页后的任务列表
  const paginatedJobs = computed(() => {
    const start = (page.value - 1) * pageSize.value
    const end = start + pageSize.value
    return filteredJobs.value.slice(start, end)
  })

  // 方法
  async function loadMetrics() {
    loading.value = true
    try {
      const response = await http.get('/api/performance-monitor/monitor')
      let data = response?.data
      
      // 处理不同的响应格式
      if (data) {
        if (data.metrics) {
          metrics.value = data.metrics
        } else if (data.compute_jobs || data.gpu_utilization || data.queue_latency || data.sla_alerts) {
          metrics.value = data as PerformanceMetrics
        } else {
          metrics.value = null
        }
      } else {
        metrics.value = null
      }
    } catch (error: any) {
      console.error('加载性能指标失败:', error)
      ElMessage.error('加载性能指标失败: ' + (error?.message || '未知错误'))
      metrics.value = null
    } finally {
      loading.value = false
    }
  }

  async function loadJobs() {
    loading.value = true
    try {
      const response = await http.get('/api/performance-monitor/jobs', {
        params: {
          page: page.value,
          size: pageSize.value,
          status: statusFilter.value || undefined
        }
      })

      let data = response?.data
      
      // 处理不同的响应格式
      if (data) {
        if (data.items && Array.isArray(data.items)) {
          jobs.value = data.items
          total.value = data.total || data.items.length
        } else if (data.jobs && Array.isArray(data.jobs)) {
          jobs.value = data.jobs
          total.value = data.total || data.jobs.length
        } else if (Array.isArray(data)) {
          jobs.value = data
          total.value = data.length
        } else {
          jobs.value = []
          total.value = 0
        }
      } else {
        jobs.value = []
        total.value = 0
      }
    } catch (error: any) {
      console.error('加载计算任务失败:', error)
      ElMessage.error('加载计算任务失败: ' + (error?.message || '未知错误'))
      jobs.value = []
      total.value = 0
    } finally {
      loading.value = false
    }
  }

  async function getJobDetail(jobId: string) {
    try {
      const response = await http.get(`/api/performance-monitor/jobs/${encodeURIComponent(jobId)}`)
      return response?.data
    } catch (error: any) {
      console.error('获取任务详情失败:', error)
      ElMessage.error('获取任务详情失败: ' + (error?.message || '未知错误'))
      throw error
    }
  }

  async function cancelJob(jobId: string) {
    try {
      const response = await http.post(`/api/performance-monitor/jobs/${encodeURIComponent(jobId)}/cancel`)
      ElMessage.success('任务已取消')
      await loadJobs()
      return response?.data
    } catch (error: any) {
      console.error('取消任务失败:', error)
      ElMessage.error('取消任务失败: ' + (error?.message || '未知错误'))
      throw error
    }
  }

  function handlePageChange(newPage: number) {
    page.value = newPage
    loadJobs()
  }

  function handleSizeChange(newSize: number) {
    pageSize.value = newSize
    page.value = 1
    loadJobs()
  }

  function handleSearch() {
    page.value = 1
    // 搜索是前端过滤，不需要重新加载
  }

  function handleStatusChange() {
    page.value = 1
    loadJobs()
  }

  return {
    // 状态
    loading,
    metrics,
    jobs,
    keyword,
    statusFilter,
    page,
    pageSize,
    total,
    
    // 计算属性
    filteredJobs,
    paginatedJobs,
    
    // 方法
    loadMetrics,
    loadJobs,
    getJobDetail,
    cancelJob,
    handlePageChange,
    handleSizeChange,
    handleSearch,
    handleStatusChange
  }
}


