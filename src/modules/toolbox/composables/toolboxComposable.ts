import { onBeforeUnmount, onMounted, ref } from 'vue'
import echarts from '@/utils/echarts'

// 类型定义
export interface IntegrityMetric { 
  key: string
  value: number 
}

export interface LogItem { 
  time: string
  level: 'INFO' | 'WARN' | 'ERROR'
  message: string
  source?: string 
}

export interface DataQuality { 
  date: string
  missing: number
  duplicate: number
  invalid: number
  total: number 
}

export function useToolbox() {
  // 响应式数据
  const integrity = ref<IntegrityMetric[]>([])
  const missingRate = ref<number>(0)
  const duplicateRate = ref<number>(0)
  const logStats = ref<{ INFO: number; WARN: number; ERROR: number }>({ INFO: 0, WARN: 0, ERROR: 0 })
  const logs = ref<LogItem[]>([])
  const dataQuality = ref<DataQuality[]>([])
  const errorTrend = ref<Array<{ date: string; count: number; level: string }>>([])
  const refreshing = ref(false)

  // 图表引用
  const qualityChart = ref<HTMLDivElement | null>(null)
  const trendChart = ref<HTMLDivElement | null>(null)
  const sourceChart = ref<HTMLDivElement | null>(null)
  
  // 图表实例
  let qualityChartInstance: echarts.ECharts | null = null
  let trendChartInstance: echarts.ECharts | null = null
  let sourceChartInstance: echarts.ECharts | null = null

  // 生成模拟数据
  function genMock() {
    integrity.value = [
      { key: '记录总数', value: 100000 },
      { key: '缺失字段条数', value: 1234 },
      { key: '异常值条数', value: 356 },
      { key: '重复记录条数', value: 210 },
      { key: '格式错误条数', value: 89 },
      { key: '时间范围异常', value: 156 },
    ]
    missingRate.value = 1.234
    duplicateRate.value = 0.21

    const info = Math.floor(200 + Math.random() * 50)
    const warn = Math.floor(40 + Math.random() * 20)
    const error = Math.floor(10 + Math.random() * 10)
    logStats.value = { INFO: info, WARN: warn, ERROR: error }

    logs.value = Array.from({ length: 30 }).map((_, i) => ({
      time: new Date(Date.now() - i * 60000).toISOString(),
      level: (['INFO', 'WARN', 'ERROR'] as const)[Math.floor(Math.random() * 3)],
      message: `示例日志 ${i + 1}: 处理任务 ${Math.floor(Math.random() * 1000)}`,
      source: ['factor_engine', 'data_provider', 'strategy_runner', 'backtest_engine'][Math.floor(Math.random() * 4)]
    }))

    // Generate 30 days of data quality metrics
    dataQuality.value = Array.from({ length: 30 }, (_, i) => {
      const date = new Date(Date.now() - (29 - i) * 86400000).toISOString().slice(0, 10)
      const total = 100000 + Math.floor(Math.random() * 50000)
      const missing = Math.floor(Math.random() * 2000)
      const duplicate = Math.floor(Math.random() * 500)
      const invalid = Math.floor(Math.random() * 800)
      return { date, missing, duplicate, invalid, total }
    })

    // Generate error trend data
    errorTrend.value = Array.from({ length: 24 }, (_, i) => {
      const date = `${Math.floor(i / 2)}:${(i % 2) * 30}`
      const count = Math.floor(Math.random() * 20)
      const level = ['ERROR', 'WARN'][Math.floor(Math.random() * 2)]
      return { date, count, level }
    })

    renderCharts()
  }

  // 渲染图表
  function renderCharts() {
    // Data Quality Trend Chart
    if (qualityChart.value && !qualityChartInstance) qualityChartInstance = echarts.init(qualityChart.value)
    const dates = dataQuality.value.map(d => d.date)
    const missingData = dataQuality.value.map(d => (d.missing / d.total * 100).toFixed(2))
    const duplicateData = dataQuality.value.map(d => (d.duplicate / d.total * 100).toFixed(2))
    const invalidData = dataQuality.value.map(d => (d.invalid / d.total * 100).toFixed(2))

    qualityChartInstance?.setOption({
      animation: false,
      tooltip: { trigger: 'axis' },
      legend: { data: ['缺失率', '重复率', '异常率'] },
      xAxis: { type: 'category', data: dates },
      yAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
      dataZoom: [{ type: 'inside' }, { type: 'slider' }],
      series: [
        { type: 'line', data: missingData, name: '缺失率', smooth: true, lineStyle: { color: '#06b6d4' } },
        { type: 'line', data: duplicateData, name: '重复率', smooth: true, lineStyle: { color: '#a78bfa' } },
        { type: 'line', data: invalidData, name: '异常率', smooth: true, lineStyle: { color: '#f59e0b' } }
      ]
    })

    // Error Trend Chart
    if (trendChart.value && !trendChartInstance) trendChartInstance = echarts.init(trendChart.value)
    const errorData = errorTrend.value.filter(t => t.level === 'ERROR').map(t => t.count)
    const warnData = errorTrend.value.filter(t => t.level === 'WARN').map(t => t.count)
    const timeLabels = errorTrend.value.map(t => t.date)

    trendChartInstance?.setOption({
      animation: false,
      tooltip: { trigger: 'axis' },
      legend: { data: ['ERROR', 'WARN'] },
      xAxis: { type: 'category', data: timeLabels },
      yAxis: { type: 'value' },
      series: [
        { type: 'bar', data: errorData, name: 'ERROR', itemStyle: { color: '#ef4444' } },
        { type: 'bar', data: warnData, name: 'WARN', itemStyle: { color: '#f59e0b' } }
      ]
    })

    // Error Source Distribution Chart
    if (sourceChart.value && !sourceChartInstance) sourceChartInstance = echarts.init(sourceChart.value)
    const sourceCount = logs.value.reduce((acc, log) => {
      if (log.source) acc[log.source] = (acc[log.source] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    sourceChartInstance?.setOption({
      animation: false,
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'pie',
          radius: ['40%', '70%'],
          data: Object.entries(sourceCount).map(([k, v]) => ({ name: k, value: v })),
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
    qualityChartInstance?.resize()
    trendChartInstance?.resize()
    sourceChartInstance?.resize()
  }

  // 生命周期钩子
  onMounted(() => {
    genMock()
    window.addEventListener('resize', resize)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', resize)
    if (qualityChartInstance) { qualityChartInstance.dispose(); qualityChartInstance = null }
    if (trendChartInstance) { trendChartInstance.dispose(); trendChartInstance = null }
    if (sourceChartInstance) { sourceChartInstance.dispose(); sourceChartInstance = null }
  })

  return {
    // 响应式数据
    integrity,
    missingRate,
    duplicateRate,
    logStats,
    logs,
    dataQuality,
    errorTrend,
    refreshing,
    
    // 图表引用
    qualityChart,
    trendChart,
    sourceChart,
    
    // 方法
    genMock,
    renderCharts,
    refresh,
    resize
  }
}
