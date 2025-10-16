/**
 * 龙虎榜单性能监控工具
 */

interface PerformanceMetrics {
  componentLoadTime: number
  dataFetchTime: number
  renderTime: number
  cacheHitRate: number
  errorRate: number
  memoryUsage: number
}

interface PerformanceEvent {
  type: 'component_load' | 'data_fetch' | 'render' | 'cache_hit' | 'cache_miss' | 'error'
  timestamp: number
  duration?: number
  data?: any
}

class DragonTigerPerformanceMonitor {
  private events: PerformanceEvent[] = []
  private metrics: Partial<PerformanceMetrics> = {}
  private timers: Map<string, number> = new Map()

  /**
   * 开始计时
   */
  startTimer(name: string): void {
    this.timers.set(name, performance.now())
  }

  /**
   * 结束计时并记录
   */
  endTimer(name: string): number {
    const startTime = this.timers.get(name)
    if (!startTime) {
      return 0
    }

    const duration = performance.now() - startTime
    this.timers.delete(name)
    
    this.recordEvent({
      type: name.includes('load') ? 'component_load' : 'render',
      timestamp: Date.now(),
      duration
    })

    return duration
  }

  /**
   * 记录事件
   */
  recordEvent(event: PerformanceEvent): void {
    this.events.push(event)
    
    // 保持事件列表大小合理
    if (this.events.length > 1000) {
      this.events = this.events.slice(-500)
    }

    // 更新指标
    this.updateMetrics()
  }

  /**
   * 记录数据获取
   */
  recordDataFetch(success: boolean, duration?: number, error?: string): void {
    this.recordEvent({
      type: 'data_fetch',
      timestamp: Date.now(),
      duration,
      data: { success, error }
    })
  }

  /**
   * 记录缓存命中
   */
  recordCacheHit(): void {
    this.recordEvent({
      type: 'cache_hit',
      timestamp: Date.now()
    })
  }

  /**
   * 记录缓存未命中
   */
  recordCacheMiss(): void {
    this.recordEvent({
      type: 'cache_miss',
      timestamp: Date.now()
    })
  }

  /**
   * 记录错误
   */
  recordError(error: string): void {
    this.recordEvent({
      type: 'error',
      timestamp: Date.now(),
      data: { error }
    })
  }

  /**
   * 更新性能指标
   */
  private updateMetrics(): void {
    const now = Date.now()
    const recentEvents = this.events.filter(e => now - e.timestamp < 60000) // 最近1分钟

    // 计算缓存命中率
    const cacheEvents = recentEvents.filter(e => e.type === 'cache_hit' || e.type === 'cache_miss')
    const cacheHits = cacheEvents.filter(e => e.type === 'cache_hit').length
    this.metrics.cacheHitRate = cacheEvents.length > 0 ? cacheHits / cacheEvents.length : 0

    // 计算错误率
    const errorEvents = recentEvents.filter(e => e.type === 'error').length
    this.metrics.errorRate = recentEvents.length > 0 ? errorEvents / recentEvents.length : 0

    // 计算平均加载时间
    const loadEvents = recentEvents.filter(e => e.type === 'component_load' && e.duration)
    if (loadEvents.length > 0) {
      this.metrics.componentLoadTime = loadEvents.reduce((sum, e) => sum + (e.duration || 0), 0) / loadEvents.length
    }

    // 计算平均数据获取时间
    const fetchEvents = recentEvents.filter(e => e.type === 'data_fetch' && e.duration)
    if (fetchEvents.length > 0) {
      this.metrics.dataFetchTime = fetchEvents.reduce((sum, e) => sum + (e.duration || 0), 0) / fetchEvents.length
    }

    // 计算内存使用情况
    if ('memory' in performance) {
      const memory = (performance as any).memory
      this.metrics.memoryUsage = memory.usedJSHeapSize / memory.totalJSHeapSize
    }
  }

  /**
   * 获取性能报告
   */
  getPerformanceReport(): PerformanceMetrics & { events: PerformanceEvent[] } {
    return {
      ...this.metrics,
      events: this.events
    } as PerformanceMetrics & { events: PerformanceEvent[] }
  }

  /**
   * 重置监控数据
   */
  reset(): void {
    this.events = []
    this.metrics = {}
    this.timers.clear()
  }

  /**
   * 导出性能数据
   */
  exportData(): string {
    return JSON.stringify({
      metrics: this.metrics,
      events: this.events,
      timestamp: Date.now()
    }, null, 2)
  }

  /**
   * 检查性能问题
   */
  checkPerformanceIssues(): string[] {
    const issues: string[] = []

    if (this.metrics.componentLoadTime && this.metrics.componentLoadTime > 1000) {
      issues.push(`组件加载时间过长: ${this.metrics.componentLoadTime.toFixed(2)}ms`)
    }

    if (this.metrics.dataFetchTime && this.metrics.dataFetchTime > 3000) {
      issues.push(`数据获取时间过长: ${this.metrics.dataFetchTime.toFixed(2)}ms`)
    }

    if (this.metrics.cacheHitRate && this.metrics.cacheHitRate < 0.3) {
      issues.push(`缓存命中率过低: ${(this.metrics.cacheHitRate * 100).toFixed(1)}%`)
    }

    if (this.metrics.errorRate && this.metrics.errorRate > 0.1) {
      issues.push(`错误率过高: ${(this.metrics.errorRate * 100).toFixed(1)}%`)
    }

    if (this.metrics.memoryUsage && this.metrics.memoryUsage > 0.8) {
      issues.push(`内存使用率过高: ${(this.metrics.memoryUsage * 100).toFixed(1)}%`)
    }

    return issues
  }
}

// 创建全局实例
export const dragonTigerPerformanceMonitor = new DragonTigerPerformanceMonitor()

// 开发环境下的调试工具
if (process.env.NODE_ENV === 'development') {
  // 将监控器暴露到全局，方便调试
  ;(window as any).dragonTigerPerformance = dragonTigerPerformanceMonitor
}
