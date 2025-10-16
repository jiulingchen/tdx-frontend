import { onBeforeUnmount, onMounted, ref } from 'vue'
import echarts from '@/utils/echarts'
import { MarketApiService } from '../../market/marketApiService'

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
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 图表引用
  const qualityChart = ref<HTMLDivElement | null>(null)
  const trendChart = ref<HTMLDivElement | null>(null)
  const sourceChart = ref<HTMLDivElement | null>(null)
  
  // 图表实例
  let qualityChartInstance: echarts.ECharts | null = null
  let trendChartInstance: echarts.ECharts | null = null
  let sourceChartInstance: echarts.ECharts | null = null

  // 获取数据质量数据
  const fetchDataQuality = async () => {
    loading.value = true
    error.value = null

    try {
      const response = await MarketApiService.toolbox.getDataQuality()
      
      if (response.success && response.data) {
        integrity.value = response.data.integrity || []
        missingRate.value = response.data.missingRate || 0
        duplicateRate.value = response.data.duplicateRate || 0
        logStats.value = response.data.logStats || { INFO: 0, WARN: 0, ERROR: 0 }
        logs.value = response.data.logs || []
        dataQuality.value = response.data.dataQuality || []
        errorTrend.value = response.data.errorTrend || []
        
        renderCharts()
      } else {
        error.value = response.message || '获取数据质量信息失败'
      }
    } catch (err: any) {
      error.value = err.message || '获取数据质量信息失败'
    } finally {
      loading.value = false
    }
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
    await fetchDataQuality()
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
    fetchDataQuality()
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
    loading,
    error,
    
    // 图表引用
    qualityChart,
    trendChart,
    sourceChart,
    
    // 方法
    fetchDataQuality,
    renderCharts,
    refresh,
    resize
  }
}