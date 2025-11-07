import http from '@/api/http'

export const toolboxApi = {
  // Docs & toolbox endpoints if available
  getDocsRoot() {
    return http.get(`/docs`)
  },
  health() {
    return http.get(`/health`)
  },
  
  // 数据质量相关API
  getDataQuality() {
    return http.get(`/api/toolbox/data-quality`)
  },
  
  // 日志分析相关API
  getLogs(params?: { level?: string; limit?: number }) {
    return http.get(`/api/toolbox/logs`, { params })
  },
  
  // 系统监控相关API
  getSystemMetrics() {
    return http.get(`/api/toolbox/system-metrics`)
  },
  
  // 交易日历
  getTradingCalendar() {
    return http.get(`/api/toolbox/trading-calendar`)
  },
  
  // 市场状态
  getMarketStatus() {
    return http.get(`/api/toolbox/market-status`)
  },
  
  // 数据统计
  getDataStatistics() {
    return http.get(`/api/toolbox/data-statistics`)
  },
  
  // 符号搜索
  searchSymbols(params: { keyword: string; limit?: number }) {
    return http.get(`/api/toolbox/symbol-search`, { params })
  },
  
  // 市场交易时间
  getMarketHours() {
    return http.get(`/api/toolbox/market-hours`)
  },
  
  // 市场活跃度
  getMarketActivity() {
    return http.get(`/api/toolbox/market-activity`)
  }
}

export type ToolboxApi = typeof toolboxApi