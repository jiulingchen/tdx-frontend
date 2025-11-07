import http from '@/api/http'

export const monitorApi = {
  // Performance
  getMetrics() {
    return http.get(`/api/performance/metrics`)
  },
  /*
  getOperationMetrics(operation: string) {
    return http.get(`/api/performance/metrics/operation/${encodeURIComponent(operation)}`)
  },
  */
  getCacheStats() {
    return http.get(`/api/performance/cache/stats`)
  },
  clearCache() {
    return http.post(`/api/performance/cache/clear`)
  },
  /*
  getSystemStatus() {
    return http.get(`/api/performance/system/status`)
  },
  */
  health() {
    return http.get(`/api/performance/health`)
  },
  // Error monitor
  /*
  getErrorSummary() {
    return http.get(`/api/errors/errors/summary`)
  },
  */
  getRecentErrors(limit = 10) {
    return http.get(`/api/errors/errors/recent`, { params: { limit } })
  },
  getFactorErrors(factor_name: string) {
    return http.get(`/api/errors/errors/factor/${encodeURIComponent(factor_name)}`)
  },
  getNullSummary() {
    return http.get(`/api/errors/nulls/summary`)
  },
  detectNulls(data_type: string) {
    return http.get(`/api/errors/nulls/detect`, { params: { data_type } })
  },
  clearErrorLogs() {
    return http.post(`/api/errors/errors/clear`)
  }
}

export type MonitorApi = typeof monitorApi