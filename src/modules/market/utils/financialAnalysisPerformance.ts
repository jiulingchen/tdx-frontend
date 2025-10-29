/**
 * 财务分析性能监控工具
 */

interface FinancialPerformanceMetrics {
  parseTime: number
  renderTime: number
  cacheHitRate: number
  memoryUsage: number
  tableRenderTime: number
}

class FinancialAnalysisPerformanceMonitor {
  private metrics: FinancialPerformanceMetrics = {
    parseTime: 0,
    renderTime: 0,
    cacheHitRate: 0,
    memoryUsage: 0,
    tableRenderTime: 0
  }

  private cacheHits = 0
  private cacheMisses = 0
  private parseTimes: number[] = []
  private renderTimes: number[] = []
  private tableRenderTimes: number[] = []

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
   * 记录表格渲染时间
   */
  recordTableRenderTime(time: number) {
    this.tableRenderTimes.push(time)
    this.metrics.tableRenderTime = this.calculateAverage(this.tableRenderTimes)
    
    // 保持最近100次记录
    if (this.tableRenderTimes.length > 100) {
      this.tableRenderTimes = this.tableRenderTimes.slice(-100)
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
  getMetrics(): FinancialPerformanceMetrics {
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
      memoryUsage: 0,
      tableRenderTime: 0
    }
    this.cacheHits = 0
    this.cacheMisses = 0
    this.parseTimes = []
    this.renderTimes = []
    this.tableRenderTimes = []
  }

  /**
   * 获取性能报告
   */
  getReport(): string {
    const metrics = this.getMetrics()
    return `
财务分析性能报告:
- 平均解析时间: ${metrics.parseTime.toFixed(2)}ms
- 平均渲染时间: ${metrics.renderTime.toFixed(2)}ms
- 平均表格渲染时间: ${metrics.tableRenderTime.toFixed(2)}ms
- 缓存命中率: ${metrics.cacheHitRate.toFixed(1)}%
- 内存使用: ${metrics.memoryUsage.toFixed(2)}MB
- 缓存命中: ${this.cacheHits}次
- 缓存未命中: ${this.cacheMisses}次
    `.trim()
  }
}

// 创建全局实例
export const financialAnalysisPerformanceMonitor = new FinancialAnalysisPerformanceMonitor()

/**
 * 财务分析性能装饰器
 */
export function measureFinancialAnalysisPerformance(target: any, propertyName: string, descriptor: PropertyDescriptor) {
  const method = descriptor.value

  descriptor.value = function (...args: any[]) {
    const start = performance.now()
    const result = method.apply(this, args)
    const end = performance.now()
    
    financialAnalysisPerformanceMonitor.recordParseTime(end - start)
    
    return result
  }

  return descriptor
}

/**
 * 表格渲染性能监控
 */
export function measureTableRenderPerformance<T extends (...args: any[]) => any>(fn: T): T {
  return ((...args: any[]) => {
    const start = performance.now()
    const result = fn(...args)
    const end = performance.now()
    
    financialAnalysisPerformanceMonitor.recordTableRenderTime(end - start)
    
    return result
  }) as T
}

/**
 * 财务数据缓存管理
 */
class FinancialDataCache {
  private cache = new Map<string, { data: any; timestamp: number }>()
  private readonly TTL = 30 * 60 * 1000 // 30分钟

  set(key: string, data: any) {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    })
  }

  get(key: string): any | null {
    const item = this.cache.get(key)
    if (!item) {
      financialAnalysisPerformanceMonitor.recordCacheMiss()
      return null
    }

    if (Date.now() - item.timestamp > this.TTL) {
      this.cache.delete(key)
      financialAnalysisPerformanceMonitor.recordCacheMiss()
      return null
    }

    financialAnalysisPerformanceMonitor.recordCacheHit()
    return item.data
  }

  clear() {
    this.cache.clear()
  }

  size() {
    return this.cache.size
  }
}

export const financialDataCache = new FinancialDataCache()
