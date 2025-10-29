/**
 * 性能监控工具
 * 用于监控行业分析组件的性能指标
 */

interface PerformanceMetrics {
  componentLoadTime: number
  dataParseTime: number
  renderTime: number
  cacheHitRate: number
  totalRequests: number
  cachedRequests: number
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics = {
    componentLoadTime: 0,
    dataParseTime: 0,
    renderTime: 0,
    cacheHitRate: 0,
    totalRequests: 0,
    cachedRequests: 0
  }

  private timers = new Map<string, number>()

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

    // 根据计时器名称更新相应的指标
    switch (name) {
      case 'componentLoad':
        this.metrics.componentLoadTime = duration
        break
      case 'dataParse':
        this.metrics.dataParseTime = duration
        break
      case 'render':
        this.metrics.renderTime = duration
        break
    }

    return duration
  }

  /**
   * 记录缓存命中
   */
  recordCacheHit(): void {
    this.metrics.cachedRequests++
    this.updateCacheHitRate()
  }

  /**
   * 记录缓存未命中
   */
  recordCacheMiss(): void {
    this.metrics.totalRequests++
    this.updateCacheHitRate()
  }

  /**
   * 记录API请求
   */
  recordApiRequest(): void {
    this.metrics.totalRequests++
    this.updateCacheHitRate()
  }

  /**
   * 更新缓存命中率
   */
  private updateCacheHitRate(): void {
    if (this.metrics.totalRequests > 0) {
      this.metrics.cacheHitRate = (this.metrics.cachedRequests / this.metrics.totalRequests) * 100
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
  reset(): void {
    this.metrics = {
      componentLoadTime: 0,
      dataParseTime: 0,
      renderTime: 0,
      cacheHitRate: 0,
      totalRequests: 0,
      cachedRequests: 0
    }
    this.timers.clear()
  }

  /**
   * 打印性能报告
   */
  printReport(): void {
    // 性能报告功能已禁用，避免控制台输出
    // 如需启用，请取消注释以下代码
    /*
    */
  }
}

// 创建全局性能监控实例
export const performanceMonitor = new PerformanceMonitor()

// 性能监控装饰器
export function withPerformanceMonitoring<T extends (...args: any[]) => any>(
  fn: T,
  name: string
): T {
  return ((...args: any[]) => {
    performanceMonitor.startTimer(name)
    const result = fn(...args)
    
    // 如果是Promise，等待完成后再结束计时
    if (result instanceof Promise) {
      return result.finally(() => {
        performanceMonitor.endTimer(name)
      })
    } else {
      performanceMonitor.endTimer(name)
      return result
    }
  }) as T
}