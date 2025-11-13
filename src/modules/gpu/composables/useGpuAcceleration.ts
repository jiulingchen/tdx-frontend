/**
 * GPU 加速计算服务组合式函数
 * 负责加载 GPU 节点、任务、执行指标并提供刷新与自动刷新能力
 */

import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import GpuMonitorApiService from '../gpuMonitorApiService'
import type { GpuNode, Task } from '../gpuMonitorApiService'

export function useGpuAcceleration() {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const nodes = ref<GpuNode[]>([])
  const tasks = ref<Task[]>([])
  const lastUpdated = ref<string>('')

  const autoRefresh = ref(false)
  const refreshInterval = ref(60) // seconds
  let timer: ReturnType<typeof setInterval> | null = null

  const summary = computed(() => {
    const totalNodes = nodes.value.length
    const onlineNodes = nodes.value.filter(n => n.status === 'online').length
    const totalGpus = nodes.value.reduce((sum, n) => sum + n.gpus.length, 0)
    const avgUtil = totalGpus > 0
      ? nodes.value.reduce((sum, n) => sum + n.gpus.reduce((acc, g) => acc + g.util, 0), 0) / totalGpus
      : 0
    const avgMem = totalGpus > 0
      ? nodes.value.reduce((sum, n) => sum + n.gpus.reduce((acc, g) => acc + g.mem, 0), 0) / totalGpus
      : 0
    const totalQueue = nodes.value.reduce((sum, n) => sum + (n.queueLen || 0), 0)

    return {
      totalNodes,
      onlineNodes,
      totalGpus,
      avgUtil,
      avgMem,
      taskCount: tasks.value.length,
      totalQueue,
    }
  })

  const taskStats = computed(() => {
    const statusMap: Record<string, number> = {}
    const typeMap: Record<string, number> = {}

    tasks.value.forEach(task => {
      statusMap[task.status] = (statusMap[task.status] || 0) + 1
      typeMap[task.type] = (typeMap[task.type] || 0) + 1
    })

    return {
      statusMap,
      typeMap,
    }
  })

  async function loadData() {
    loading.value = true
    error.value = null
    try {
      const response = await GpuMonitorApiService.getGpuMonitorData()
      if (response.success) {
        nodes.value = response.data?.nodes || []
        tasks.value = response.data?.tasks || []
        lastUpdated.value = new Date().toISOString()
      } else {
        error.value = response.message || '获取 GPU 监控数据失败'
      }
    } catch (err: any) {
      console.error('load gpu monitor data error', err)
      error.value = err?.message || '获取 GPU 监控数据失败'
      nodes.value = []
      tasks.value = []
    } finally {
      loading.value = false
    }
  }

  function refresh() {
    return loadData()
  }

  function toggleAutoRefresh(value: boolean) {
    autoRefresh.value = value
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    if (value) {
      timer = setInterval(() => {
        loadData().catch(() => undefined)
      }, refreshInterval.value * 1000)
    }
  }

  function updateRefreshInterval(value: number) {
    refreshInterval.value = value
    if (autoRefresh.value) {
      toggleAutoRefresh(false)
      toggleAutoRefresh(true)
    }
  }

  onMounted(() => {
    loadData()
  })

  onBeforeUnmount(() => {
    if (timer) {
      clearInterval(timer)
    }
  })

  return {
    loading,
    error,
    nodes,
    tasks,
    summary,
    taskStats,
    lastUpdated,
    autoRefresh,
    refreshInterval,
    refresh,
    toggleAutoRefresh,
    updateRefreshInterval,
  }
}
