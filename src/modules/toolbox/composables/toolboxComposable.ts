import { onBeforeUnmount, onMounted, ref } from 'vue'
import echarts from '@/utils/echarts'
import { toolboxApi } from '../toolboxApi'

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

export interface SystemMetric {
  name: string
  value: number
  unit: string
}

export interface TradingDay {
  date: string
  isTradingDay: boolean
  market: string
}

export interface MarketStatus {
  market: string
  status: string
  lastUpdate: string
}

export interface DataStatistic {
  category: string
  count: number
  lastUpdate: string
}

// 存储当前的请求控制器，用于取消请求
let currentControllers: AbortController[] = []

// 取消所有正在进行的请求
function cancelAllRequests() {
  currentControllers.forEach(controller => {
    controller.abort()
  })
  currentControllers = []
}

// 创建新的请求控制器
function createRequestController(): AbortController {
  const controller = new AbortController()
  currentControllers.push(controller)
  return controller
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
  
  // 新增的响应式数据
  const systemMetrics = ref<SystemMetric[]>([])
  const tradingCalendar = ref<TradingDay[]>([])
  const marketStatus = ref<MarketStatus[]>([])
  const dataStatistics = ref<DataStatistic[]>([])
  const searchResults = ref<any[]>([])

  // 图表引用
  const qualityChart = ref<HTMLDivElement | null>(null)
  const trendChart = ref<HTMLDivElement | null>(null)
  const sourceChart = ref<HTMLDivElement | null>(null)
  const systemMetricsChart = ref<HTMLDivElement | null>(null)
  
  // 图表实例
  let qualityChartInstance: echarts.ECharts | null = null
  let trendChartInstance: echarts.ECharts | null = null
  let sourceChartInstance: echarts.ECharts | null = null
  let systemMetricsChartInstance: echarts.ECharts | null = null

  // 获取数据质量数据
  const fetchDataQuality = async (params?: { symbol?: string; market?: string; category?: string; limit?: number }) => {
    loading.value = true
    error.value = null

    try {
      createRequestController()
      const response = await toolboxApi.getDataQuality(params)
      
      // 检查响应是否有效
      if (response && response.data) {
        // 检查是否有数据字段
        if ('data' in response && response.data !== null) {
          const data = response.data;
          
          // 处理完整性指标
          if (data.integrity && Array.isArray(data.integrity)) {
            integrity.value = data.integrity
          }
          
          // 处理缺失率和重复率
          missingRate.value = typeof data.missingRate === 'number' ? data.missingRate : 0
          duplicateRate.value = typeof data.duplicateRate === 'number' ? data.duplicateRate : 0
          
          // 处理日志统计
          if (data.logStats && typeof data.logStats === 'object') {
            logStats.value = {
              INFO: typeof data.logStats.INFO === 'number' ? data.logStats.INFO : 0,
              WARN: typeof data.logStats.WARN === 'number' ? data.logStats.WARN : 0,
              ERROR: typeof data.logStats.ERROR === 'number' ? data.logStats.ERROR : 0
            }
          }
          
          // 处理日志数据
          if (data.logs && Array.isArray(data.logs)) {
            logs.value = data.logs
          }
          
          // 处理数据质量趋势
          if (data.dataQuality && Array.isArray(data.dataQuality)) {
            dataQuality.value = data.dataQuality
          }
          
          // 处理错误趋势
          if (data.errorTrend && Array.isArray(data.errorTrend)) {
            errorTrend.value = data.errorTrend
          }
          
          renderCharts()
        } else {
          error.value = '获取数据质量信息失败：响应数据为空'
        }
      } else {
        error.value = '获取数据质量信息失败：无效响应'
      }
    } catch (err: any) {
      // 忽略取消请求的错误
      if (err.name !== 'CanceledError') {
        error.value = err.message || '获取数据质量信息失败'
        console.error('获取数据质量信息失败:', err)
      }
    } finally {
      loading.value = false
    }
  }
  
  // 获取系统指标数据
  const fetchSystemMetrics = async () => {
    try {
      createRequestController()
      const response = await toolboxApi.getSystemMetrics()
      
      // 检查响应是否有效
      if (response && response.data) {
        // 检查是否有数据字段
        if ('data' in response && response.data !== null) {
          const data = response.data;
          
          // 处理系统指标
          if (data.metrics && Array.isArray(data.metrics)) {
            systemMetrics.value = data.metrics
          }
          
          renderSystemMetricsChart()
        }
      }
    } catch (err: any) {
      // 忽略取消请求的错误
      if (err.name !== 'CanceledError') {
        console.error('获取系统指标失败:', err)
      }
    }
  }
  
  // 获取交易日历
  const fetchTradingCalendar = async (year?: number) => {
    try {
      createRequestController()
      // 如果没有提供年份，使用当前年份
      const currentYear = year || new Date().getFullYear()
      const response = await toolboxApi.getTradingCalendar({ year: currentYear })
      
      // 检查响应是否有效
      if (response && response.data) {
        // 检查是否有数据字段
        if ('data' in response && response.data !== null) {
          const data = response.data;
          
          // 处理交易日历
          if (data.calendar && Array.isArray(data.calendar)) {
            tradingCalendar.value = data.calendar
          }
        }
      }
    } catch (err: any) {
      // 忽略取消请求的错误
      if (err.name !== 'CanceledError') {
        console.error('获取交易日历失败:', err)
      }
    }
  }
  
  // 获取市场状态
  const fetchMarketStatus = async () => {
    try {
      createRequestController()
      const response = await toolboxApi.getMarketStatus()
      
      // 检查响应是否有效
      if (response && response.data) {
        // 检查是否有数据字段
        if ('data' in response && response.data !== null) {
          const data = response.data;
          
          // 处理市场状态
          if (data.status && Array.isArray(data.status)) {
            marketStatus.value = data.status
          }
        }
      }
    } catch (err: any) {
      // 忽略取消请求的错误
      if (err.name !== 'CanceledError') {
        console.error('获取市场状态失败:', err)
      }
    }
  }
  
  // 获取数据统计
  const fetchDataStatistics = async (params?: { symbol?: string; market?: string; category?: string; limit?: number }) => {
    try {
      createRequestController()
      const response = await toolboxApi.getDataStatistics(params)
      
      // 检查响应是否有效
      if (response && response.data) {
        // 检查是否有数据字段
        if ('data' in response && response.data !== null) {
          const data = response.data;
          
          // 处理数据统计
          if (data.statistics && Array.isArray(data.statistics)) {
            dataStatistics.value = data.statistics
          }
        }
      }
    } catch (err: any) {
      // 忽略取消请求的错误
      if (err.name !== 'CanceledError') {
        console.error('获取数据统计失败:', err)
      }
    }
  }
  
  // 搜索符号
  const searchSymbols = async (keyword: string, limit: number = 10) => {
    try {
      createRequestController()
      const response = await toolboxApi.searchSymbols({ keyword, limit })
      
      // 检查响应是否有效
      if (response && response.data) {
        // 检查是否有数据字段
        if ('data' in response && response.data !== null) {
          const data = response.data;
          
          // 处理搜索结果
          if (data.results && Array.isArray(data.results)) {
            searchResults.value = data.results
          }
        }
      }
    } catch (err: any) {
      // 忽略取消请求的错误
      if (err.name !== 'CanceledError') {
        console.error('符号搜索失败:', err)
      }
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
  
  // 渲染系统指标图表
  function renderSystemMetricsChart() {
    if (systemMetricsChart.value && !systemMetricsChartInstance) systemMetricsChartInstance = echarts.init(systemMetricsChart.value)
    
    const metricNames = systemMetrics.value.map(m => m.name)
    const metricValues = systemMetrics.value.map(m => m.value)
    
    systemMetricsChartInstance?.setOption({
      animation: false,
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: metricNames },
      yAxis: { type: 'value' },
      series: [
        {
          type: 'bar',
          data: metricValues,
          itemStyle: { color: '#3b82f6' }
        }
      ]
    })
  }

  // 刷新数据
  async function refresh() {
    // 取消之前的请求
    cancelAllRequests()
    
    refreshing.value = true
    try {
      await Promise.all([
        fetchDataQuality({
          symbol: '000001',  // 默认使用平安银行作为示例
          market: 'SZ',      // 默认使用深圳市场
          category: 'day',   // 默认使用日线数据
          limit: 100         // 默认限制100条
        }),
        fetchSystemMetrics(),
        fetchTradingCalendar(),
        fetchMarketStatus(),
        fetchDataStatistics({
          symbol: '000001',  // 默认使用平安银行作为示例
          market: 'SZ',      // 默认使用深圳市场
          category: 'day',   // 默认使用日线数据
          limit: 100         // 默认限制100条
        })
      ])
    } catch (err) {
      console.error('刷新数据失败:', err)
    } finally {
      refreshing.value = false
    }
  }

  // 调整图表大小
  function resize() {
    qualityChartInstance?.resize()
    trendChartInstance?.resize()
    sourceChartInstance?.resize()
    systemMetricsChartInstance?.resize()
  }

  // 生命周期钩子
  onMounted(() => {
    refresh()
    window.addEventListener('resize', resize)
  })

  onBeforeUnmount(() => {
    // 组件卸载时取消所有请求
    cancelAllRequests()
    
    window.removeEventListener('resize', resize)
    if (qualityChartInstance) { qualityChartInstance.dispose(); qualityChartInstance = null }
    if (trendChartInstance) { trendChartInstance.dispose(); trendChartInstance = null }
    if (sourceChartInstance) { sourceChartInstance.dispose(); sourceChartInstance = null }
    if (systemMetricsChartInstance) { systemMetricsChartInstance.dispose(); systemMetricsChartInstance = null }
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
    systemMetrics,
    tradingCalendar,
    marketStatus,
    dataStatistics,
    searchResults,
    
    // 图表引用
    qualityChart,
    trendChart,
    sourceChart,
    systemMetricsChart,
    
    // 方法
    fetchDataQuality,
    fetchSystemMetrics,
    fetchTradingCalendar,
    fetchMarketStatus,
    fetchDataStatistics,
    searchSymbols,
    renderCharts,
    renderSystemMetricsChart,
    refresh,
    resize
  }
}