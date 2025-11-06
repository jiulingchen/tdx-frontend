import { Ref } from 'vue'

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

export function useToolbox(): {
  // 响应式数据
  integrity: Ref<IntegrityMetric[]>
  missingRate: Ref<number>
  duplicateRate: Ref<number>
  logStats: Ref<{ INFO: number; WARN: number; ERROR: number }>
  logs: Ref<LogItem[]>
  dataQuality: Ref<DataQuality[]>
  errorTrend: Ref<Array<{ date: string; count: number; level: string }>>
  refreshing: Ref<boolean>
  loading: Ref<boolean>
  error: Ref<string | null>
  systemMetrics: Ref<SystemMetric[]>
  tradingCalendar: Ref<TradingDay[]>
  marketStatus: Ref<MarketStatus[]>
  dataStatistics: Ref<DataStatistic[]>
  searchResults: Ref<any[]>
  
  // 图表引用
  qualityChart: Ref<HTMLDivElement | null>
  trendChart: Ref<HTMLDivElement | null>
  sourceChart: Ref<HTMLDivElement | null>
  systemMetricsChart: Ref<HTMLDivElement | null>
  
  // 方法
  fetchDataQuality: () => Promise<void>
  fetchSystemMetrics: () => Promise<void>
  fetchTradingCalendar: () => Promise<void>
  fetchMarketStatus: () => Promise<void>
  fetchDataStatistics: () => Promise<void>
  searchSymbols: (keyword: string, limit?: number) => Promise<void>
  renderCharts: () => void
  renderSystemMetricsChart: () => void
  refresh: () => Promise<void>
  resize: () => void
}