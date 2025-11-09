/**
 * Toolbox Composable
 * 解耦版本：使用依赖注入，不直接依赖API和图表库
 */

import { ref } from 'vue'
import type { Ref } from 'vue'
import { RequestControllerService } from '../services/requestControllerService'
import type { IToolboxApi } from '../types/toolboxApi.interface'
import type {
  IntegrityMetric,
  LogItem,
  DataQuality,
  ErrorTrendItem,
  SystemMetric,
  SystemMetricsDetail,
  TradingDay,
  TradingCalendarData,
  MarketStatus,
  DataStatistic,
  DataStatisticsDetail,
  DataQualityDetail
} from '../types'

/**
 * Toolbox Composable 配置接口
 */
export interface UseToolboxOptions {
  api?: IToolboxApi
  requestController?: RequestControllerService
}

/**
 * Toolbox Composable 返回值接口
 */
export interface UseToolboxReturn {
  // 响应式数据
  integrity: Ref<IntegrityMetric[]>
  missingRate: Ref<number>
  duplicateRate: Ref<number>
  logStats: Ref<{ INFO: number; WARN: number; ERROR: number }>
  logs: Ref<LogItem[]>
  dataQuality: Ref<DataQuality[]>
  errorTrend: Ref<ErrorTrendItem[]>
  refreshing: Ref<boolean>
  loading: Ref<boolean>
  error: Ref<string | null>
  systemMetrics: Ref<SystemMetric[]>
  systemMetricsDetail: Ref<SystemMetricsDetail | null>
  tradingCalendar: Ref<TradingDay[]>
  tradingCalendarData: Ref<TradingCalendarData | null>
  marketStatus: Ref<MarketStatus | null>
  dataQualityDetail: Ref<DataQualityDetail | null>
  dataStatistics: Ref<DataStatistic[]>
  dataStatisticsDetail: Ref<DataStatisticsDetail | null>
  searchResults: Ref<any[]>
  
  // 方法
  fetchDataQuality: (params?: { symbol?: string; market?: string; category?: string; limit?: number }) => Promise<void>
  fetchSystemMetrics: () => Promise<void>
  fetchTradingCalendar: (year?: number) => Promise<void>
  fetchMarketStatus: () => Promise<void>
  fetchDataQualityDetail: (params: { symbol: string; market: string; category: string; limit: number }) => Promise<void>
  fetchDataStatistics: (params?: { symbol?: string; market?: string; category?: string; limit?: number }) => Promise<void>
  searchSymbols: (keyword: string, limit?: number, markets?: string[]) => Promise<void>
  refresh: () => Promise<void>
  dispose: () => void
}

/**
 * 数据解析工具函数
 */
function parseDataQualityResponse(data: any): {
  integrity: IntegrityMetric[]
  missingRate: number
  duplicateRate: number
  logStats: { INFO: number; WARN: number; ERROR: number }
  logs: LogItem[]
  dataQuality: DataQuality[]
  errorTrend: ErrorTrendItem[]
} {
  // 处理完整性指标
  let integrity: IntegrityMetric[] = []
  if (data.integrity && Array.isArray(data.integrity)) {
    integrity = data.integrity.map((item: any) => {
      if (typeof item === 'object' && item !== null) {
        return {
          key: item.key || item.name || item.label || '',
          value: typeof item.value === 'number' ? item.value : parseFloat(item.value) || 0
        }
      }
      return { key: '', value: 0 }
    }).filter((item: IntegrityMetric) => item.key)
  } else if (data.integrity && typeof data.integrity === 'object') {
    integrity = Object.entries(data.integrity).map(([key, value]) => ({
      key,
      value: typeof value === 'number' ? value : parseFloat(String(value)) || 0
    }))
  }

  // 处理缺失率和重复率
  const missingRate = typeof data.missingRate === 'number' 
    ? data.missingRate 
    : (typeof data.missing_rate === 'number' ? data.missing_rate : 0)
  const duplicateRate = typeof data.duplicateRate === 'number' 
    ? data.duplicateRate 
    : (typeof data.duplicate_rate === 'number' ? data.duplicate_rate : 0)
  
  // 处理日志统计
  const logStats = {
    INFO: typeof data.logStats?.INFO === 'number' ? data.logStats.INFO : (typeof data.logStats?.info === 'number' ? data.logStats.info : 0),
    WARN: typeof data.logStats?.WARN === 'number' ? data.logStats.WARN : (typeof data.logStats?.warn === 'number' ? data.logStats.warn : 0),
    ERROR: typeof data.logStats?.ERROR === 'number' ? data.logStats.ERROR : (typeof data.logStats?.error === 'number' ? data.logStats.error : 0)
  }
  
  // 处理日志数据
  const logs: LogItem[] = data.logs && Array.isArray(data.logs)
    ? data.logs.map((log: any) => ({
        time: log.time || log.timestamp || log.date || '',
        level: log.level || log.severity || 'INFO',
        message: log.message || log.msg || log.content || '',
        source: log.source || log.origin || log.module || ''
      }))
    : []
  
  // 处理数据质量趋势
  let dataQuality: DataQuality[] = []
  if (data.dataQuality && Array.isArray(data.dataQuality)) {
    dataQuality = data.dataQuality.map((item: any) => ({
      date: item.date || item.time || item.timestamp || '',
      missing: typeof item.missing === 'number' ? item.missing : parseFloat(item.missing) || 0,
      duplicate: typeof item.duplicate === 'number' ? item.duplicate : parseFloat(item.duplicate) || 0,
      invalid: typeof item.invalid === 'number' ? item.invalid : parseFloat(item.invalid) || 0,
      total: typeof item.total === 'number' ? item.total : parseFloat(item.total) || 0
    })).filter((item: DataQuality) => item.date)
  } else if (data.data_quality && Array.isArray(data.data_quality)) {
    dataQuality = data.data_quality.map((item: any) => ({
      date: item.date || item.time || item.timestamp || '',
      missing: typeof item.missing === 'number' ? item.missing : parseFloat(item.missing) || 0,
      duplicate: typeof item.duplicate === 'number' ? item.duplicate : parseFloat(item.duplicate) || 0,
      invalid: typeof item.invalid === 'number' ? item.invalid : parseFloat(item.invalid) || 0,
      total: typeof item.total === 'number' ? item.total : parseFloat(item.total) || 0
    })).filter((item: DataQuality) => item.date)
  }
  
  // 处理错误趋势
  let errorTrend: ErrorTrendItem[] = []
  if (data.errorTrend && Array.isArray(data.errorTrend)) {
    errorTrend = data.errorTrend.map((item: any) => ({
      date: item.date || item.time || item.timestamp || '',
      count: typeof item.count === 'number' ? item.count : parseFloat(item.count) || 0,
      level: item.level || item.severity || 'ERROR'
    })).filter((item: ErrorTrendItem) => item.date)
  } else if (data.error_trend && Array.isArray(data.error_trend)) {
    errorTrend = data.error_trend.map((item: any) => ({
      date: item.date || item.time || item.timestamp || '',
      count: typeof item.count === 'number' ? item.count : parseFloat(item.count) || 0,
      level: item.level || item.severity || 'ERROR'
    })).filter((item: ErrorTrendItem) => item.date)
  }

  return {
    integrity,
    missingRate,
    duplicateRate,
    logStats,
    logs,
    dataQuality,
    errorTrend
  }
}

/**
 * Toolbox Composable
 * @param options 配置选项，包含API和请求控制器
 */
export function useToolbox(options: UseToolboxOptions = {}): UseToolboxReturn {
  // 使用依赖注入的API，如果没有提供则使用默认实现（需要在调用时提供）
  const api = options.api
  if (!api) {
    console.warn('useToolbox: API not provided, some functions may not work')
  }

  // 使用实例级别的请求控制器
  const requestController = options.requestController || new RequestControllerService()

  // 响应式数据
  const integrity = ref<IntegrityMetric[]>([])
  const missingRate = ref<number>(0)
  const duplicateRate = ref<number>(0)
  const logStats = ref<{ INFO: number; WARN: number; ERROR: number }>({ INFO: 0, WARN: 0, ERROR: 0 })
  const logs = ref<LogItem[]>([])
  const dataQuality = ref<DataQuality[]>([])
  const errorTrend = ref<ErrorTrendItem[]>([])
  const refreshing = ref(false)
  const loading = ref(false)
  const error = ref<string | null>(null)
  
  const systemMetrics = ref<SystemMetric[]>([])
  const systemMetricsDetail = ref<SystemMetricsDetail | null>(null)
  const tradingCalendar = ref<TradingDay[]>([])
  const tradingCalendarData = ref<TradingCalendarData | null>(null)
  const marketStatus = ref<MarketStatus | null>(null)
  const dataQualityDetail = ref<DataQualityDetail | null>(null)
  const dataStatistics = ref<DataStatistic[]>([])
  const dataStatisticsDetail = ref<DataStatisticsDetail | null>(null)
  const searchResults = ref<any[]>([])

  // 获取数据质量数据
  const fetchDataQuality = async (params?: { symbol?: string; market?: string; category?: string; limit?: number }) => {
    if (!api) {
      error.value = 'API未提供'
      return
    }

    loading.value = true
    error.value = null

    try {
      // http 客户端已经管理了请求取消，这里不需要手动创建控制器
      const response = await api.getDataQuality(params)
      
      if (response && response.data) {
        let data: any = null
        
        if ('data' in response && response.data !== null) {
          data = response.data
        } else if (response.data !== null) {
          data = response.data
        }
          
        if (data) {
          const parsed = parseDataQualityResponse(data)
          integrity.value = parsed.integrity
          missingRate.value = parsed.missingRate
          duplicateRate.value = parsed.duplicateRate
          logStats.value = parsed.logStats
          logs.value = parsed.logs
          dataQuality.value = parsed.dataQuality
          errorTrend.value = parsed.errorTrend
        } else {
          error.value = '获取数据质量信息失败：响应数据为空'
        }
      } else {
        error.value = '获取数据质量信息失败：无效响应'
      }
    } catch (err: any) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        error.value = err.message || '获取数据质量信息失败'
        console.error('获取数据质量信息失败:', err)
        // 重置数据为空
        integrity.value = []
        missingRate.value = 0
        duplicateRate.value = 0
        logStats.value = { INFO: 0, WARN: 0, ERROR: 0 }
        logs.value = []
        dataQuality.value = []
        errorTrend.value = []
      }
    } finally {
      loading.value = false
    }
  }
  
  // 获取系统指标数据
  const fetchSystemMetrics = async () => {
    if (!api) {
      console.error('API未提供')
      return
    }

    try {
      // http 客户端已经管理了请求取消
      const response = await api.getSystemMetrics()
      
      if (response && response.data) {
        let data: any = null
        
        if ('data' in response && response.data !== null) {
          data = response.data
        } else if (response.data !== null) {
          data = response.data
        }
        
        if (data) {
          // 处理新的系统指标详情格式
          if (data.system && data.cache && data.performance && data.service) {
            systemMetricsDetail.value = {
              timestamp: data.timestamp || new Date().toISOString(),
              system: {
                cpu: {
                  usage_percent: data.system.cpu?.usage_percent || 0,
                  count: data.system.cpu?.count || 0,
                  frequency: data.system.cpu?.frequency || 0
                },
                memory: {
                  total: data.system.memory?.total || 0,
                  available: data.system.memory?.available || 0,
                  used: data.system.memory?.used || 0,
                  usage_percent: data.system.memory?.usage_percent || 0
                },
                disk: {
                  total: data.system.disk?.total || 0,
                  used: data.system.disk?.used || 0,
                  free: data.system.disk?.free || 0,
                  usage_percent: data.system.disk?.usage_percent || 0
                },
                platform: {
                  system: data.system.platform?.system || '',
                  release: data.system.platform?.release || '',
                  machine: data.system.platform?.machine || '',
                  processor: data.system.platform?.processor || ''
                }
              },
              cache: {
                hit_count: data.cache?.hit_count || 0,
                miss_count: data.cache?.miss_count || 0,
                total_requests: data.cache?.total_requests || 0,
                hit_rate_percent: data.cache?.hit_rate_percent || 0,
                note: data.cache?.note
              },
              performance: {
                total_operations: data.performance?.total_operations || 0,
                success_rate: data.performance?.success_rate || 0,
                average_duration: data.performance?.average_duration || 0,
                operations: data.performance?.operations || {}
              },
              service: {
                status: data.service?.status || 'unknown',
                uptime_seconds: data.service?.uptime_seconds || 0,
                process_id: data.service?.process_id || 0,
                cpu_percent: data.service?.cpu_percent || 0,
                memory_percent: data.service?.memory_percent || 0,
                version: data.service?.version || ''
              }
            }
            
            // 转换为数组格式用于图表和表格展示
            const metricsData: SystemMetric[] = [
              { name: 'CPU使用率', value: data.system.cpu?.usage_percent || 0, unit: '%' },
              { name: 'CPU核心数', value: data.system.cpu?.count || 0, unit: '核' },
              { name: 'CPU频率', value: data.system.cpu?.frequency || 0, unit: 'MHz' },
              { name: '内存使用率', value: data.system.memory?.usage_percent || 0, unit: '%' },
              { name: '内存总量', value: data.system.memory?.total || 0, unit: 'B' },
              { name: '内存已用', value: data.system.memory?.used || 0, unit: 'B' },
              { name: '内存可用', value: data.system.memory?.available || 0, unit: 'B' },
              { name: '磁盘使用率', value: data.system.disk?.usage_percent || 0, unit: '%' },
              { name: '磁盘总量', value: data.system.disk?.total || 0, unit: 'B' },
              { name: '磁盘已用', value: data.system.disk?.used || 0, unit: 'B' },
              { name: '磁盘空闲', value: data.system.disk?.free || 0, unit: 'B' },
              { name: '缓存命中率', value: data.cache?.hit_rate_percent || 0, unit: '%' },
              { name: '缓存命中数', value: data.cache?.hit_count || 0, unit: '次' },
              { name: '缓存未命中数', value: data.cache?.miss_count || 0, unit: '次' },
              { name: '总请求数', value: data.cache?.total_requests || 0, unit: '次' },
              { name: '总操作数', value: data.performance?.total_operations || 0, unit: '次' },
              { name: '成功率', value: data.performance?.success_rate || 0, unit: '%' },
              { name: '平均耗时', value: data.performance?.average_duration || 0, unit: 'ms' },
              { name: '服务CPU使用率', value: data.service?.cpu_percent || 0, unit: '%' },
              { name: '服务内存使用率', value: data.service?.memory_percent || 0, unit: '%' }
            ]
            systemMetrics.value = metricsData
          } else {
            // 兼容旧格式
            let metricsData: SystemMetric[] = []
            
            if (data.metrics && Array.isArray(data.metrics)) {
              metricsData = data.metrics
            } else if (Array.isArray(data)) {
              metricsData = data
            } else if (typeof data === 'object') {
              metricsData = Object.entries(data).map(([name, value]: [string, any]) => ({
                name,
                value: typeof value === 'number' ? value : parseFloat(value) || 0,
                unit: typeof value === 'string' && value.includes('%') ? '%' : ''
              }))
            }
            
            if (metricsData.length > 0 && metricsData.every(m => m.name && typeof m.value === 'number')) {
              systemMetrics.value = metricsData
              systemMetricsDetail.value = null
            } else {
              systemMetrics.value = []
              systemMetricsDetail.value = null
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        console.error('获取系统指标失败:', err)
        systemMetrics.value = []
        systemMetricsDetail.value = null
      }
    }
  }
  
  // 获取交易日历
  const fetchTradingCalendar = async (year?: number) => {
    if (!api) {
      console.error('API未提供')
      return
    }

    try {
      // http 客户端已经管理了请求取消
      const currentYear = year || new Date().getFullYear()
      const response = await api.getTradingCalendar({ year: currentYear })
      
      if (response && response.data) {
        let data: any = null
        
        if ('data' in response && response.data !== null) {
          data = response.data
        } else if (response.data !== null) {
          data = response.data
        }
        
        if (data) {
          // 处理新的数据格式
          if (data.year && data.total_trading_days !== undefined && data.months && Array.isArray(data.months)) {
            tradingCalendarData.value = {
              year: typeof data.year === 'number' ? data.year : parseInt(data.year) || currentYear,
              total_trading_days: typeof data.total_trading_days === 'number' 
                ? data.total_trading_days 
                : parseInt(data.total_trading_days) || 0,
              months: data.months.map((month: any) => ({
                month: typeof month.month === 'number' ? month.month : parseInt(month.month) || 0,
                month_name: month.month_name || month.monthName || `第${month.month}月`,
                trading_days: typeof month.trading_days === 'number' 
                  ? month.trading_days 
                  : parseInt(month.trading_days) || 0,
                weekends: typeof month.weekends === 'number' 
                  ? month.weekends 
                  : parseInt(month.weekends) || 0,
                holidays: typeof month.holidays === 'number' 
                  ? month.holidays 
                  : parseInt(month.holidays) || 0
              }))
            }
          }
          // 兼容旧格式
          else if (data.calendar && Array.isArray(data.calendar)) {
            const calendarData = data.calendar.map((item: any) => ({
              date: item.date || item.time || item.timestamp || '',
              isTradingDay: typeof item.isTradingDay === 'boolean' 
                ? item.isTradingDay 
                : (typeof item.is_trading_day === 'boolean' 
                  ? item.is_trading_day 
                  : (item.tradingDay === true || item.trading_day === true || item.status === 'trading')),
              market: item.market || item.exchange || 'SH'
            })).filter((item: TradingDay) => item.date)
            
            calendarData.sort((a: TradingDay, b: TradingDay) => {
              const dateA = new Date(a.date).getTime()
              const dateB = new Date(b.date).getTime()
              return dateA - dateB
            })
            
            tradingCalendar.value = calendarData
            tradingCalendarData.value = null
          }
          else if (Array.isArray(data)) {
            const calendarData = data.map((item: any) => ({
              date: item.date || item.time || item.timestamp || '',
              isTradingDay: typeof item.isTradingDay === 'boolean' 
                ? item.isTradingDay 
                : (typeof item.is_trading_day === 'boolean' 
                  ? item.is_trading_day 
                  : (item.tradingDay === true || item.trading_day === true || item.status === 'trading')),
              market: item.market || item.exchange || 'SH'
            })).filter((item: TradingDay) => item.date)
            
            calendarData.sort((a: TradingDay, b: TradingDay) => {
              const dateA = new Date(a.date).getTime()
              const dateB = new Date(b.date).getTime()
              return dateA - dateB
            })
            
            tradingCalendar.value = calendarData
            tradingCalendarData.value = null
          } else {
            tradingCalendar.value = []
            tradingCalendarData.value = null
          }
        } else {
          tradingCalendar.value = []
          tradingCalendarData.value = null
        }
      }
    } catch (err: any) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        console.error('获取交易日历失败:', err)
        tradingCalendar.value = []
        tradingCalendarData.value = null
      }
    }
  }
  
  // 获取市场状态
  const fetchMarketStatus = async () => {
    if (!api) {
      console.error('API未提供')
      return
    }

    try {
      // http 客户端已经管理了请求取消
      const response = await api.getMarketStatus()
      
      if (response && response.data) {
        let data: any = null
        
        if ('data' in response && response.data !== null) {
          data = response.data
        } else if (response.data !== null) {
          data = response.data
        }
        
        if (data) {
          if (data.status && data.message && data.details) {
            marketStatus.value = {
              status: data.status || 'unknown',
              message: data.message || '',
              timestamp: data.timestamp || new Date().toISOString(),
              details: {
                is_trading_day: data.details.is_trading_day || false,
                is_weekend: data.details.is_weekend || false,
                current_time: data.details.current_time || '',
                trading_session: data.details.trading_session || '',
                shanghai: {
                  is_open: data.details.shanghai?.is_open || false,
                  trading_session: data.details.shanghai?.trading_session || 'closed',
                  next_open: data.details.shanghai?.next_open
                },
                shenzhen: {
                  is_open: data.details.shenzhen?.is_open || false,
                  trading_session: data.details.shenzhen?.trading_session || 'closed',
                  next_open: data.details.shenzhen?.next_open
                },
                server_time: data.details.server_time || ''
              }
            }
          } else {
            marketStatus.value = null
          }
        } else {
          marketStatus.value = null
        }
      }
    } catch (err: any) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        console.error('获取市场状态失败:', err)
        marketStatus.value = null
      }
    }
  }
  
  // 获取数据统计
  const fetchDataStatistics = async (params?: { symbol?: string; market?: string; category?: string; limit?: number }) => {
    if (!api) {
      console.error('API未提供')
      return
    }

    try {
      // http 客户端已经管理了请求取消
      const response = await api.getDataStatistics(params)
      
      if (response && response.data) {
        let data: any = null
        
        if ('data' in response && response.data !== null) {
          data = response.data
        } else if (response.data !== null) {
          data = response.data
        }
        
        if (data) {
          if (data.symbol && data.market && data.statistics && data.summary) {
            dataStatisticsDetail.value = {
              symbol: data.symbol || '',
              market: data.market || '',
              category: data.category || '',
              period: data.period || '',
              timestamp: data.timestamp || new Date().toISOString(),
              statistics: {
                price: {
                  open: {
                    count: data.statistics.price?.open?.count || 0,
                    mean: data.statistics.price?.open?.mean || 0,
                    median: data.statistics.price?.open?.median || 0,
                    std: data.statistics.price?.open?.std || 0,
                    min: data.statistics.price?.open?.min || 0,
                    max: data.statistics.price?.open?.max || 0,
                    q25: data.statistics.price?.open?.q25 || 0,
                    q75: data.statistics.price?.open?.q75 || 0
                  },
                  high: {
                    count: data.statistics.price?.high?.count || 0,
                    mean: data.statistics.price?.high?.mean || 0,
                    median: data.statistics.price?.high?.median || 0,
                    std: data.statistics.price?.high?.std || 0,
                    min: data.statistics.price?.high?.min || 0,
                    max: data.statistics.price?.high?.max || 0,
                    q25: data.statistics.price?.high?.q25 || 0,
                    q75: data.statistics.price?.high?.q75 || 0
                  },
                  low: {
                    count: data.statistics.price?.low?.count || 0,
                    mean: data.statistics.price?.low?.mean || 0,
                    median: data.statistics.price?.low?.median || 0,
                    std: data.statistics.price?.low?.std || 0,
                    min: data.statistics.price?.low?.min || 0,
                    max: data.statistics.price?.low?.max || 0,
                    q25: data.statistics.price?.low?.q25 || 0,
                    q75: data.statistics.price?.low?.q75 || 0
                  },
                  close: {
                    count: data.statistics.price?.close?.count || 0,
                    mean: data.statistics.price?.close?.mean || 0,
                    median: data.statistics.price?.close?.median || 0,
                    std: data.statistics.price?.close?.std || 0,
                    min: data.statistics.price?.close?.min || 0,
                    max: data.statistics.price?.close?.max || 0,
                    q25: data.statistics.price?.close?.q25 || 0,
                    q75: data.statistics.price?.close?.q75 || 0
                  }
                },
                volume: {
                  count: data.statistics.volume?.count || 0,
                  mean: data.statistics.volume?.mean || 0,
                  median: data.statistics.volume?.median || 0,
                  std: data.statistics.volume?.std || 0,
                  min: data.statistics.volume?.min || 0,
                  max: data.statistics.volume?.max || 0,
                  q25: data.statistics.volume?.q25 || 0,
                  q75: data.statistics.volume?.q75 || 0
                },
                amount: {
                  count: data.statistics.amount?.count || 0,
                  mean: data.statistics.amount?.mean || 0,
                  median: data.statistics.amount?.median || 0,
                  std: data.statistics.amount?.std || 0,
                  min: data.statistics.amount?.min || 0,
                  max: data.statistics.amount?.max || 0,
                  q25: data.statistics.amount?.q25 || 0,
                  q75: data.statistics.amount?.q75 || 0
                }
              },
              summary: {
                total_bars: data.summary?.total_bars || 0,
                date_range: {
                  start: data.summary?.date_range?.start || '',
                  end: data.summary?.date_range?.end || ''
                },
                price_range: {
                  lowest: data.summary?.price_range?.lowest || 0,
                  highest: data.summary?.price_range?.highest || 0,
                  range: data.summary?.price_range?.range || 0,
                  range_percent: data.summary?.price_range?.range_percent || 0
                },
                volume_summary: {
                  total_volume: data.summary?.volume_summary?.total_volume || 0,
                  average_volume: data.summary?.volume_summary?.average_volume || 0,
                  max_volume: data.summary?.volume_summary?.max_volume || 0,
                  min_volume: data.summary?.volume_summary?.min_volume || 0
                }
              }
            }
            dataStatistics.value = []
          } else {
            if (data.statistics && Array.isArray(data.statistics)) {
              dataStatistics.value = data.statistics
            } else if (Array.isArray(data)) {
              dataStatistics.value = data
            } else {
              dataStatistics.value = []
            }
            dataStatisticsDetail.value = null
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        console.error('获取数据统计失败:', err)
        dataStatistics.value = []
        dataStatisticsDetail.value = null
      }
    }
  }
  
  // 获取数据质量详情
  const fetchDataQualityDetail = async (params: { symbol: string; market: string; category: string; limit: number }) => {
    if (!api) {
      error.value = 'API未提供'
      return
    }

    try {
      // http 客户端已经管理了请求取消
      const response = await api.getDataQuality(params, { timeout: 60000 })
      
      if (response && response.data) {
        let data: any = null
        
        if ('data' in response && response.data !== null) {
          data = response.data
        } else if (response.data !== null) {
          data = response.data
        }
        
        if (data) {
          if (data.symbol && data.market && data.quote_quality && data.bars_quality && data.overall_quality) {
            dataQualityDetail.value = {
              symbol: data.symbol || '',
              market: data.market || '',
              category: data.category || '',
              timestamp: data.timestamp || new Date().toISOString(),
              quote_quality: {
                has_nulls: data.quote_quality.has_nulls || false,
                null_count: data.quote_quality.null_count || 0,
                null_percentage: data.quote_quality.null_percentage || 0,
                data_completeness: data.quote_quality.data_completeness || 0,
                fields_quality: data.quote_quality.fields_quality || {},
                suggestions: data.quote_quality.suggestions || []
              },
              bars_quality: {
                has_nulls: data.bars_quality.has_nulls || false,
                null_count: data.bars_quality.null_count || 0,
                null_percentage: data.bars_quality.null_percentage || 0,
                data_completeness: data.bars_quality.data_completeness || 0,
                bars_count: data.bars_quality.bars_count || 0,
                fields_quality: data.bars_quality.fields_quality || {},
                suggestions: data.bars_quality.suggestions || []
              },
              overall_quality: {
                score: data.overall_quality.score || 0,
                level: data.overall_quality.level || 'unknown',
                quote_score: data.overall_quality.quote_score || 0,
                bars_score: data.overall_quality.bars_score || 0,
                issues: data.overall_quality.issues || [],
                recommendations: data.overall_quality.recommendations || []
              }
            }
          } else {
            dataQualityDetail.value = null
          }
        } else {
          dataQualityDetail.value = null
        }
      }
    } catch (err: any) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
          console.error('获取数据质量详情超时:', err)
          error.value = '请求超时，数据质量分析可能需要较长时间，请稍后重试'
        } else {
          console.error('获取数据质量详情失败:', err)
          error.value = err.message || '获取数据质量详情失败'
        }
      }
    }
  }
  
  // 搜索符号
  const searchSymbols = async (keyword: string, limit: number = 50, markets: string[] = ['SH', 'SZ']) => {
    if (!api) {
      console.error('API未提供')
      return
    }

    try {
      // http 客户端已经管理了请求取消
      if (!keyword || !keyword.trim()) {
        searchResults.value = []
        return
      }
      
      const searchPromises = markets.map(market => 
        api.searchSymbols({ market, limit }).catch(() => null)
      )
      
      const responses = await Promise.all(searchPromises)
      
      let allResults: any[] = []
      responses.forEach((response) => {
        if (response && response.data) {
          const data = response.data
          let items: any[] = []
          
          if (Array.isArray(data)) {
            items = data
          } else if (data.items && Array.isArray(data.items)) {
            items = data.items
          } else if (data.data && Array.isArray(data.data)) {
            items = data.data
          } else if (data.results && Array.isArray(data.results)) {
            items = data.results
          }
          
          allResults = allResults.concat(items)
        }
      })
      
      const q = keyword.trim().toUpperCase()
      const filtered = allResults.filter((item: any) => {
        const symbol = (item.symbol || '').toUpperCase()
        const name = (item.name || '').toUpperCase()
        return symbol.includes(q) || name.includes(q)
      })
      
      const uniqueResults = filtered.reduce((acc: any[], item: any) => {
        const key = `${item.symbol}-${item.market}`
        if (!acc.find(existing => `${existing.symbol}-${existing.market}` === key)) {
          acc.push(item)
        }
        return acc
      }, [])
      
      searchResults.value = uniqueResults.slice(0, limit)
    } catch (err: any) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        console.error('符号搜索失败:', err)
        searchResults.value = []
      }
    }
  }

  // 刷新数据
  const refresh = async () => {
    // http 客户端已经管理了请求取消，这里调用 cancelAll 作为额外保障
    requestController.cancelAll()
    
    refreshing.value = true
    try {
      await Promise.all([
        fetchDataQuality({
          symbol: '000001',
          market: 'SZ',
          category: 'day',
          limit: 100
        }),
        fetchSystemMetrics(),
        fetchTradingCalendar(),
        fetchMarketStatus(),
        fetchDataStatistics({
          symbol: '000001',
          market: 'SZ',
          category: 'day',
          limit: 100
        })
      ])
    } catch (err) {
      console.error('刷新数据失败:', err)
    } finally {
      refreshing.value = false
    }
  }

  // 清理资源
  const dispose = () => {
    requestController.dispose()
  }

  return {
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
    systemMetricsDetail,
    tradingCalendar,
    tradingCalendarData,
    marketStatus,
    dataQualityDetail,
    dataStatistics,
    dataStatisticsDetail,
    searchResults,
    fetchDataQuality,
    fetchSystemMetrics,
    fetchTradingCalendar,
    fetchMarketStatus,
    fetchDataQualityDetail,
    fetchDataStatistics,
    searchSymbols,
    refresh,
    dispose
  }
}
