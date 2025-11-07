import { onBeforeUnmount, onMounted, ref } from 'vue'
import echarts from '@/utils/echarts'
// 使用依赖注入获取服务，避免直接导入
import { getApiService, API_SERVICE_KEYS } from '@/core/services/ApiServiceRegistry'
import type { IApiService } from '@/core/interfaces/IApiService'
import type { GpuNode, Task } from '../gpuMonitorApiService'

export function useGpuMonitor() {
  // 响应式数据
  const nodes = ref<GpuNode[]>([])
  const tasks = ref<Task[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const refreshing = ref(false)

  // 图表引用
  const overviewChart = ref<HTMLDivElement | null>(null)
  const gpuTrendChart = ref<HTMLDivElement | null>(null)
  const queueChart = ref<HTMLDivElement | null>(null)
  let overviewChartInstance: echarts.EChartsType | null = null
  let gpuTrendChartInstance: echarts.EChartsType | null = null
  let queueChartInstance: echarts.EChartsType | null = null

  // 获取GPU监控数据
  const fetchGpuData = async () => {
    loading.value = true
    error.value = null

    try {
      // 通过依赖注入获取服务
      const marketApiService = getApiService(API_SERVICE_KEYS.MARKET)
      if (!marketApiService) {
        throw new Error('MarketApiService not available')
      }
      
      // 使用接口方法，避免直接依赖实现
      const response = await (marketApiService as any).gpu?.getGpuMonitorData()
      
      if (response.success && response.data) {
        nodes.value = response.data.nodes || []
        tasks.value = response.data.tasks || []
        renderCharts()
      } else {
        error.value = response.message || '获取GPU监控数据失败'
      }
    } catch (err: any) {
      error.value = err.message || '获取GPU监控数据失败'
    } finally {
      loading.value = false
    }
  }

  // 渲染图表
  function renderCharts() {
    // Overview Chart
    if (overviewChart.value && !overviewChartInstance) {
      overviewChartInstance = echarts.init(overviewChart.value)
    }
    
    const onlineNodes = nodes.value.filter(n => n.status === 'online').length
    const totalNodes = nodes.value.length
    // const totalGpus = nodes.value.reduce((sum, n) => sum + n.gpus.length, 0)
    // const activeGpus = nodes.value.reduce((sum, n) => sum + n.gpus.filter(g => g.util > 0).length, 0)
    
    overviewChartInstance?.setOption({
      animation: false,
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'pie',
          radius: ['40%', '70%'],
          data: [
            { name: '在线节点', value: onlineNodes },
            { name: '离线节点', value: totalNodes - onlineNodes }
          ],
          emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
        }
      ]
    })

    // GPU Trend Chart
    if (gpuTrendChart.value && !gpuTrendChartInstance) {
      gpuTrendChartInstance = echarts.init(gpuTrendChart.value)
    }
    
    const gpuUtilData = nodes.value.flatMap(n => n.gpus.map(g => g.util))
    const gpuMemData = nodes.value.flatMap(n => n.gpus.map(g => g.mem))
    const gpuTempData = nodes.value.flatMap(n => n.gpus.map(g => g.temp))
    
    gpuTrendChartInstance?.setOption({
      animation: false,
      tooltip: { trigger: 'axis' },
      legend: { data: ['GPU利用率', '显存使用率', '温度'] },
      xAxis: { type: 'category', data: nodes.value.flatMap(n => n.gpus.map(g => g.id)) },
      yAxis: { type: 'value' },
      series: [
        { type: 'bar', data: gpuUtilData, name: 'GPU利用率', itemStyle: { color: '#3b82f6' } },
        { type: 'bar', data: gpuMemData, name: '显存使用率', itemStyle: { color: '#10b981' } },
        { type: 'line', data: gpuTempData, name: '温度', itemStyle: { color: '#f59e0b' } }
      ]
    })

    // Queue Chart
    if (queueChart.value && !queueChartInstance) {
      queueChartInstance = echarts.init(queueChart.value)
    }
    
    const queueData = nodes.value.map(n => ({ name: n.host, value: n.queueLen }))
    
    queueChartInstance?.setOption({
      animation: false,
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'pie',
          radius: ['40%', '70%'],
          data: queueData,
          emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
        }
      ]
    })
  }

  // 刷新数据
  async function refresh() {
    refreshing.value = true
    await fetchGpuData()
    refreshing.value = false
  }

  // 调整图表大小
  function resize() {
    overviewChartInstance?.resize()
    gpuTrendChartInstance?.resize()
    queueChartInstance?.resize()
  }

  // 生命周期钩子
  onMounted(() => {
    fetchGpuData()
    window.addEventListener('resize', resize)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', resize)
    if (overviewChartInstance) { overviewChartInstance.dispose(); overviewChartInstance = null }
    if (gpuTrendChartInstance) { gpuTrendChartInstance.dispose(); gpuTrendChartInstance = null }
    if (queueChartInstance) { queueChartInstance.dispose(); queueChartInstance = null }
  })

  return {
    // 响应式数据
    nodes,
    tasks,
    loading,
    error,
    refreshing,
    
    // 图表引用
    overviewChart,
    gpuTrendChart,
    queueChart,
    
    // 方法
    fetchGpuData,
    renderCharts,
    refresh,
    resize
  }
}