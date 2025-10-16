// 关联个股性能监控工具
interface PerformanceEvent {
  type: 'dataFetch' | 'parse' | 'render' | 'cacheHit' | 'error'
  timestamp: number
  duration?: number
  details?: any
}

interface PerformanceMetrics {
  totalRequests: number
  cacheHits: number
  averageFetchTime: number
  averageParseTime: number
  averageRenderTime: number
  errorCount: number
  lastFetchTime?: number
}

class RelatedStocksPerformanceMonitor {
  private events: PerformanceEvent[] = []
  private metrics: Partial<PerformanceMetrics> = {}
  private timers: Map<string, number> = new Map()

  // 开始计时
  startTimer(name: string): void {
    this.timers.set(name, performance.now())
  }

  // 结束计时并记录
  endTimer(name: string): number {
    const startTime = this.timers.get(name)
    if (!startTime) return 0
    
    const duration = performance.now() - startTime
    this.timers.delete(name)
    return duration
  }

  // 记录事件
  recordEvent(type: PerformanceEvent['type'], details?: any, duration?: number): void {
    const event: PerformanceEvent = {
      type,
      timestamp: performance.now(),
      duration,
      details
    }
    this.events.push(event)
    
    // 保持最近1000个事件
    if (this.events.length > 1000) {
      this.events = this.events.slice(-1000)
    }
    
    this.updateMetrics()
  }

  // 记录数据获取
  recordDataFetch(success: boolean, duration?: number, error?: string): void {
    this.recordEvent('dataFetch', { success, error }, duration)
    if (success) {
      this.metrics.totalRequests = (this.metrics.totalRequests || 0) + 1
      this.metrics.lastFetchTime = Date.now()
    } else {
      this.metrics.errorCount = (this.metrics.errorCount || 0) + 1
    }
  }

  // 记录解析性能
  recordParse(duration: number, itemCount: number): void {
    this.recordEvent('parse', { itemCount }, duration)
  }

  // 记录渲染性能
  recordRender(duration: number, componentCount: number): void {
    this.recordEvent('render', { componentCount }, duration)
  }

  // 记录缓存命中
  recordCacheHit(): void {
    this.recordEvent('cacheHit')
    this.metrics.cacheHits = (this.metrics.cacheHits || 0) + 1
  }

  // 记录错误
  recordError(error: string, details?: any): void {
    this.recordEvent('error', { error, ...details })
    this.metrics.errorCount = (this.metrics.errorCount || 0) + 1
  }

  // 更新性能指标
  private updateMetrics(): void {
    const fetchEvents = this.events.filter(e => e.type === 'dataFetch' && e.duration)
    const parseEvents = this.events.filter(e => e.type === 'parse' && e.duration)
    const renderEvents = this.events.filter(e => e.type === 'render' && e.duration)

    if (fetchEvents.length > 0) {
      this.metrics.averageFetchTime = fetchEvents.reduce((sum, e) => sum + (e.duration || 0), 0) / fetchEvents.length
    }

    if (parseEvents.length > 0) {
      this.metrics.averageParseTime = parseEvents.reduce((sum, e) => sum + (e.duration || 0), 0) / parseEvents.length
    }

    if (renderEvents.length > 0) {
      this.metrics.averageRenderTime = renderEvents.reduce((sum, e) => sum + (e.duration || 0), 0) / renderEvents.length
    }
  }

  // 获取性能报告
  getPerformanceReport(): PerformanceMetrics {
    return {
      totalRequests: this.metrics.totalRequests || 0,
      cacheHits: this.metrics.cacheHits || 0,
      averageFetchTime: this.metrics.averageFetchTime || 0,
      averageParseTime: this.metrics.averageParseTime || 0,
      averageRenderTime: this.metrics.averageRenderTime || 0,
      errorCount: this.metrics.errorCount || 0,
      lastFetchTime: this.metrics.lastFetchTime
    }
  }

  // 检查性能问题
  checkPerformanceIssues(): string[] {
    const issues: string[] = []
    const report = this.getPerformanceReport()

    if (report.averageFetchTime > 3000) {
      issues.push('数据获取时间过长，建议检查网络或API性能')
    }

    if (report.averageParseTime > 1000) {
      issues.push('数据解析时间过长，建议优化解析逻辑')
    }

    if (report.averageRenderTime > 500) {
      issues.push('组件渲染时间过长，建议优化渲染逻辑')
    }

    if (report.errorCount > 5) {
      issues.push('错误次数过多，建议检查错误处理')
    }

    const cacheHitRate = report.totalRequests > 0 ? (report.cacheHits / report.totalRequests) * 100 : 0
    if (cacheHitRate < 50 && report.totalRequests > 10) {
      issues.push('缓存命中率较低，建议优化缓存策略')
    }

    return issues
  }

  // 清理数据
  clear(): void {
    this.events = []
    this.metrics = {}
    this.timers.clear()
  }
}

export const relatedStocksPerformanceMonitor = new RelatedStocksPerformanceMonitor()

// 在开发环境下暴露到全局
if (process.env.NODE_ENV === 'development') {
  ;(window as any).relatedStocksPerformance = relatedStocksPerformanceMonitor
}
