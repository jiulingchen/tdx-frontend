/**
 * 经营分析性能监控工具
 */

interface PerformanceMetrics {
  dataFetchTime: number
  parseTime: number
  renderTime: number
  cacheHitRate: number
  totalRequests: number
  cacheHits: number
  averageResponseTime: number
}

class BusinessAnalysisPerformanceMonitor {
  private metrics: PerformanceMetrics = {
    dataFetchTime: 0,
    parseTime: 0,
    renderTime: 0,
    cacheHitRate: 0,
    totalRequests: 0,
    cacheHits: 0,
    averageResponseTime: 0
  }

  private requestTimes: number[] = []
  private startTime: number = 0

  /**
   * 开始监控数据获取
   */
  startDataFetch() {
    this.startTime = performance.now()
  }

  /**
   * 结束监控数据获取
   */
  endDataFetch() {
    if (this.startTime > 0) {
      const duration = performance.now() - this.startTime
      this.metrics.dataFetchTime = duration
      this.requestTimes.push(duration)
      this.updateAverageResponseTime()
    }
  }

  /**
   * 开始监控解析时间
   */
  startParse() {
    this.startTime = performance.now()
  }

  /**
   * 结束监控解析时间
   */
  endParse() {
    if (this.startTime > 0) {
      this.metrics.parseTime = performance.now() - this.startTime
    }
  }

  /**
   * 开始监控渲染时间
   */
  startRender() {
    this.startTime = performance.now()
  }

  /**
   * 结束监控渲染时间
   */
  endRender() {
    if (this.startTime > 0) {
      this.metrics.renderTime = performance.now() - this.startTime
    }
  }

  /**
   * 记录缓存命中
   */
  recordCacheHit() {
    this.metrics.cacheHits++
    this.updateCacheHitRate()
  }

  /**
   * 记录请求
   */
  recordRequest() {
    this.metrics.totalRequests++
    this.updateCacheHitRate()
  }

  /**
   * 更新缓存命中率
   */
  private updateCacheHitRate() {
    if (this.metrics.totalRequests > 0) {
      this.metrics.cacheHitRate = (this.metrics.cacheHits / this.metrics.totalRequests) * 100
    }
  }

  /**
   * 更新平均响应时间
   */
  private updateAverageResponseTime() {
    if (this.requestTimes.length > 0) {
      const sum = this.requestTimes.reduce((a, b) => a + b, 0)
      this.metrics.averageResponseTime = sum / this.requestTimes.length
    }
  }

  /**
   * 获取性能指标
   */
  getMetrics(): PerformanceMetrics {
    return { ...this.metrics }
  }

  /**
   * 重置指标
   */
  reset() {
    this.metrics = {
      dataFetchTime: 0,
      parseTime: 0,
      renderTime: 0,
      cacheHitRate: 0,
      totalRequests: 0,
      cacheHits: 0,
      averageResponseTime: 0
    }
    this.requestTimes = []
    this.startTime = 0
  }

  /**
   * 获取性能报告
   */
  getPerformanceReport(): string {
    const metrics = this.getMetrics()
    return `
经营分析性能报告:
- 数据获取时间: ${metrics.dataFetchTime.toFixed(2)}ms
- 解析时间: ${metrics.parseTime.toFixed(2)}ms
- 渲染时间: ${metrics.renderTime.toFixed(2)}ms
- 缓存命中率: ${metrics.cacheHitRate.toFixed(2)}%
- 总请求数: ${metrics.totalRequests}
- 缓存命中数: ${metrics.cacheHits}
- 平均响应时间: ${metrics.averageResponseTime.toFixed(2)}ms
    `.trim()
  }

  /**
   * 检查性能是否达标
   */
  isPerformanceGood(): boolean {
    const metrics = this.getMetrics()
    return (
      metrics.dataFetchTime < 1000 && // 数据获取 < 1秒
      metrics.parseTime < 500 && // 解析 < 500ms
      metrics.renderTime < 300 && // 渲染 < 300ms
      metrics.cacheHitRate > 50 // 缓存命中率 > 50%
    )
  }
}

// 创建全局实例
export const businessAnalysisPerformanceMonitor = new BusinessAnalysisPerformanceMonitor()

// 性能优化建议
export const getPerformanceOptimizationSuggestions = (metrics: PerformanceMetrics): string[] => {
  const suggestions: string[] = []

  if (metrics.dataFetchTime > 1000) {
    suggestions.push('数据获取时间过长，建议优化API响应或增加缓存')
  }

  if (metrics.parseTime > 500) {
    suggestions.push('解析时间过长，建议优化解析算法或使用异步解析')
  }

  if (metrics.renderTime > 300) {
    suggestions.push('渲染时间过长，建议优化组件渲染或使用虚拟滚动')
  }

  if (metrics.cacheHitRate < 50) {
    suggestions.push('缓存命中率较低，建议优化缓存策略')
  }

  if (metrics.averageResponseTime > 800) {
    suggestions.push('平均响应时间过长，建议优化整体性能')
  }

  return suggestions
}
