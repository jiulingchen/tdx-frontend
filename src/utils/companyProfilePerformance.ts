/**
 * 公司概况性能监控工具
 */

interface PerformanceMetrics {
  parseTime: number
  renderTime: number
  cacheHitRate: number
  memoryUsage: number
}

class CompanyProfilePerformanceMonitor {
  private metrics: PerformanceMetrics = {
    parseTime: 0,
    renderTime: 0,
    cacheHitRate: 0,
    memoryUsage: 0
  }

  private cacheHits = 0
  private cacheMisses = 0
  private parseTimes: number[] = []
  private renderTimes: number[] = []

  /**
   * 记录解析时间
   */
  recordParseTime(time: number) {
    this.parseTimes.push(time)
    this.metrics.parseTime = this.calculateAverage(this.parseTimes)
    
    // 保持最近100次记录
    if (this.parseTimes.length > 100) {
      this.parseTimes = this.parseTimes.slice(-100)
    }
  }

  /**
   * 记录渲染时间
   */
  recordRenderTime(time: number) {
    this.renderTimes.push(time)
    this.metrics.renderTime = this.calculateAverage(this.renderTimes)
    
    // 保持最近100次记录
    if (this.renderTimes.length > 100) {
      this.renderTimes = this.renderTimes.slice(-100)
    }
  }

  /**
   * 记录缓存命中
   */
  recordCacheHit() {
    this.cacheHits++
    this.updateCacheHitRate()
  }

  /**
   * 记录缓存未命中
   */
  recordCacheMiss() {
    this.cacheMisses++
    this.updateCacheHitRate()
  }

  /**
   * 更新缓存命中率
   */
  private updateCacheHitRate() {
    const total = this.cacheHits + this.cacheMisses
    this.metrics.cacheHitRate = total > 0 ? (this.cacheHits / total) * 100 : 0
  }

  /**
   * 记录内存使用情况
   */
  recordMemoryUsage() {
    if (performance.memory) {
      this.metrics.memoryUsage = performance.memory.usedJSHeapSize / 1024 / 1024 // MB
    }
  }

  /**
   * 计算平均值
   */
  private calculateAverage(numbers: number[]): number {
    if (numbers.length === 0) return 0
    return numbers.reduce((sum, num) => sum + num, 0) / numbers.length
  }

  /**
   * 获取性能指标
   */
  getMetrics(): PerformanceMetrics {
    this.recordMemoryUsage()
    return { ...this.metrics }
  }

  /**
   * 重置指标
   */
  reset() {
    this.metrics = {
      parseTime: 0,
      renderTime: 0,
      cacheHitRate: 0,
      memoryUsage: 0
    }
    this.cacheHits = 0
    this.cacheMisses = 0
    this.parseTimes = []
    this.renderTimes = []
  }

  /**
   * 获取性能报告
   */
  getReport(): string {
    const metrics = this.getMetrics()
    return `
公司概况性能报告:
- 平均解析时间: ${metrics.parseTime.toFixed(2)}ms
- 平均渲染时间: ${metrics.renderTime.toFixed(2)}ms
- 缓存命中率: ${metrics.cacheHitRate.toFixed(1)}%
- 内存使用: ${metrics.memoryUsage.toFixed(2)}MB
- 缓存命中: ${this.cacheHits}次
- 缓存未命中: ${this.cacheMisses}次
    `.trim()
  }
}

// 创建全局实例
export const companyProfilePerformanceMonitor = new CompanyProfilePerformanceMonitor()

/**
 * 性能装饰器
 */
export function measureCompanyProfilePerformance(target: any, propertyName: string, descriptor: PropertyDescriptor) {
  const method = descriptor.value

  descriptor.value = function (...args: any[]) {
    const start = performance.now()
    const result = method.apply(this, args)
    const end = performance.now()
    
    companyProfilePerformanceMonitor.recordParseTime(end - start)
    
    return result
  }

  return descriptor
}

/**
 * 渲染性能监控
 */
export function measureRenderPerformance<T extends (...args: any[]) => any>(fn: T): T {
  return ((...args: any[]) => {
    const start = performance.now()
    const result = fn(...args)
    const end = performance.now()
    
    companyProfilePerformanceMonitor.recordRenderTime(end - start)
    
    return result
  }) as T
}
