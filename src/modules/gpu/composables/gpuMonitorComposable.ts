import { onBeforeUnmount, onMounted, ref } from 'vue'
import echarts from '@/utils/echarts'

// 类型定义
interface Gpu { 
  id: string
  name: string
  util: number
  mem: number
  temp: number 
}

interface Node { 
  id: string
  host: string
  status: 'online' | 'offline'
  gpus: Gpu[]
  queueLen: number
  cpu: number
  ram: number 
}

interface Task { 
  id: string
  type: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  priority: number
  duration: number 
}

export function useGpuMonitor() {
  // 响应式数据
  const nodes = ref<Node[]>([])
  const tasks = ref<Task[]>([])
  const refreshing = ref(false)
  
  // 图表引用
  const overviewChart = ref<HTMLDivElement | null>(null)
  const gpuTrendChart = ref<HTMLDivElement | null>(null)
  const queueChart = ref<HTMLDivElement | null>(null)
  let overviewChartInstance: echarts.EChartsType | null = null
  let gpuTrendChartInstance: echarts.EChartsType | null = null
  let queueChartInstance: echarts.EChartsType | null = null

  // 生成模拟数据
  function genMock() {
    nodes.value = Array.from({ length: 4 }).map((_, i) => ({
      id: `node-${i+1}`,
      host: `10.0.0.${10+i}`,
      status: Math.random() > 0.1 ? 'online' : 'offline',
      cpu: Math.floor(20 + Math.random()*60),
      ram: Math.floor(30 + Math.random()*50),
      gpus: Array.from({ length: 2 + (i%3) }).map((__, gi) => ({
        id: `${i+1}-${gi+1}`,
        name: `GPU ${gi+1}`,
        util: Math.floor(20 + Math.random()*75),
        mem: Math.floor(10 + Math.random()*80),
        temp: Math.floor(45 + Math.random()*25),
      })),
      queueLen: Math.floor(Math.random()*15),
    }))

    tasks.value = Array.from({ length: 25 }).map((_, i) => ({
      id: `task-${i+1}`,
      type: ['factor', 'backtest', 'optimization', 'analysis'][Math.floor(Math.random()*4)],
      status: ['pending', 'running', 'completed', 'failed'][Math.floor(Math.random()*4)] as any,
      priority: Math.floor(Math.random()*5) + 1,
      duration: Math.floor(Math.random()*300) + 30,
    }))

    renderCharts()
  }

  // 渲染图表
  function renderCharts() {
    // Overview Chart - Node Status & GPU Count
    if (overviewChart.value && !overviewChartInstance) overviewChartInstance = echarts.init(overviewChart.value)
    const onlineNodes = nodes.value.filter(n => n.status === 'online').length
    const totalGpus = nodes.value.reduce((s, n) => s + n.gpus.length, 0)
    const avgUtil = nodes.value.reduce((s, n) => s + n.gpus.reduce((ss, g) => ss + g.util, 0), 0) / totalGpus

    overviewChartInstance?.setOption({
      animation: false,
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'gauge',
          radius: '80%',
          startAngle: 180,
          endAngle: 0,
          min: 0,
          max: 100,
          splitNumber: 10,
          axisLine: { lineStyle: { width: 6, color: [[0.3, '#ff6b76'], [0.7, '#e7b800'], [1, '#91cc75']] } },
          pointer: { icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z', length: '12%', width: 20, offsetCenter: [0, '-60%'] },
          axisTick: { length: 12, lineStyle: { color: 'auto', width: 2 } },
          splitLine: { length: 20, lineStyle: { color: 'auto', width: 5 } },
          axisLabel: { distance: 30, color: '#333', fontSize: 12 },
          title: { offsetCenter: [0, '-20%'], fontSize: 20 },
          detail: { offsetCenter: [0, '-40%'], valueAnimation: true, formatter: '{value}%', color: 'auto' },
          data: [{ value: avgUtil, name: 'GPU 平均利用率' }]
        }
      ]
    })

    // GPU Trend Chart
    if (gpuTrendChart.value && !gpuTrendChartInstance) gpuTrendChartInstance = echarts.init(gpuTrendChart.value)
    const timePoints = Array.from({ length: 24 }, (_, i) => `${i}:00`)
    const gpuData = nodes.value.flatMap(n => n.gpus).map(g => g.util)
    const memData = nodes.value.flatMap(n => n.gpus).map(g => g.mem)

    gpuTrendChartInstance?.setOption({
      animation: false,
      tooltip: { trigger: 'axis' },
      legend: { data: ['GPU利用率', '显存使用'] },
      xAxis: { type: 'category', data: timePoints },
      yAxis: { type: 'value', min: 0, max: 100, axisLabel: { formatter: '{value}%' } },
      series: [
        { type: 'line', data: gpuData, name: 'GPU利用率', smooth: true, showSymbol: false, lineStyle: { color: '#10b981' } },
        { type: 'line', data: memData, name: '显存使用', smooth: true, showSymbol: false, lineStyle: { color: '#f59e0b' } }
      ]
    })

    // Queue Chart - Task Status Distribution
    if (queueChart.value && !queueChartInstance) queueChartInstance = echarts.init(queueChart.value)
    const statusCount = tasks.value.reduce((acc, t) => { acc[t.status] = (acc[t.status] || 0) + 1; return acc }, {} as Record<string, number>)
    const typeCount = tasks.value.reduce((acc, t) => { acc[t.type] = (acc[t.type] || 0) + 1; return acc }, {} as Record<string, number>)

    queueChartInstance?.setOption({
      animation: false,
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'pie',
          radius: ['40%', '70%'],
          data: Object.entries(statusCount).map(([k, v]) => ({ name: k, value: v })),
          emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
        }
      ]
    })
  }

  // 刷新数据
  async function refresh() {
    refreshing.value = true
    await new Promise(r => setTimeout(r, 300))
    genMock()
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
    genMock()
    window.addEventListener('resize', resize)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', resize)
    if (overviewChartInstance) { 
      overviewChartInstance.dispose()
      overviewChartInstance = null 
    }
    if (gpuTrendChartInstance) { 
      gpuTrendChartInstance.dispose()
      gpuTrendChartInstance = null 
    }
    if (queueChartInstance) { 
      queueChartInstance.dispose()
      queueChartInstance = null 
    }
  })

  return {
    // 响应式数据
    nodes,
    tasks,
    refreshing,
    
    // 图表引用
    overviewChart,
    gpuTrendChart,
    queueChart,
    
    // 方法
    genMock,
    renderCharts,
    refresh,
    resize
  }
}