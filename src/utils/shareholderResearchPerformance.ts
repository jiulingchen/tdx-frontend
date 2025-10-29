/**
 * 股东研究性能监控工具
 */

// 扩展 Performance 接口以包含非标准的 memory 属性
declare global {
  interface Performance {
    memory?: {
      usedJSHeapSize: number
      totalJSHeapSize: number
      jsHeapSizeLimit: number
    }
  }
}

interface PerformanceMetrics {
  parseTime: number
  renderTime: number
  cacheHitRate: number
  memoryUsage: number
  apiRequestTime: number
  componentLoadTime: number
}

class ShareholderResearchPerformanceMonitor {
  private metrics: PerformanceMetrics = {
    parseTime: 0,
    renderTime: 0,
    cacheHitRate: 0,
    memoryUsage: 0,
    apiRequestTime: 0,
    componentLoadTime: 0
  }

  private cacheHits = 0
  private cacheMisses = 0
  private parseTimes: number[] = []
  private renderTimes: number[] = []
  private apiRequestTimes: number[] = []
  private componentLoadTimes: number[] = []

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
   * 记录API请求时间
   */
  recordApiRequestTime(time: number) {
    this.apiRequestTimes.push(time)
    this.metrics.apiRequestTime = this.calculateAverage(this.apiRequestTimes)
    
    // 保持最近100次记录
    if (this.apiRequestTimes.length > 100) {
      this.apiRequestTimes = this.apiRequestTimes.slice(-100)
    }
  }

  /**
   * 记录组件加载时间
   */
  recordComponentLoadTime(time: number) {
    this.componentLoadTimes.push(time)
    this.metrics.componentLoadTime = this.calculateAverage(this.componentLoadTimes)
    
    // 保持最近100次记录
    if (this.componentLoadTimes.length > 100) {
      this.componentLoadTimes = this.componentLoadTimes.slice(-100)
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
   * 使用现代标准API或回退到非标准API
   */
  async recordMemoryUsage() {
    try {
      // 尝试使用标准的内存测量API（如果可用）
      if ('measureUserAgentSpecificMemory' in performance) {
        const memoryUsage = await (performance as any).measureUserAgentSpecificMemory()
        this.metrics.memoryUsage = memoryUsage.bytes / 1024 / 1024 // 转换为MB
      } 
      // 回退到非标准的memory属性（主要用于Chrome）
      else if (performance.memory) {
        this.metrics.memoryUsage = performance.memory.usedJSHeapSize / 1024 / 1024 // MB
      }
    } catch (error) {
      // 如果两种方法都不可用，则保持memoryUsage为0
      this.metrics.memoryUsage = 0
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
  async getMetrics(): Promise<PerformanceMetrics> {
    await this.recordMemoryUsage()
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
      apiRequestTime: 0,
      componentLoadTime: 0
    }
    this.cacheHits = 0
    this.cacheMisses = 0
    this.parseTimes = []
    this.renderTimes = []
    this.apiRequestTimes = []
    this.componentLoadTimes = []
  }

  /**
   * 获取性能报告
   */
  async getReport(): Promise<string> {
    const metrics = await this.getMetrics()
    return `
股东研究性能报告:
- 平均解析时间: ${metrics.parseTime.toFixed(2)}ms
- 平均渲染时间: ${metrics.renderTime.toFixed(2)}ms
- 平均API请求时间: ${metrics.apiRequestTime.toFixed(2)}ms
- 平均组件加载时间: ${metrics.componentLoadTime.toFixed(2)}ms
- 缓存命中率: ${metrics.cacheHitRate.toFixed(1)}%
- 内存使用: ${metrics.memoryUsage.toFixed(2)}MB
- 缓存命中: ${this.cacheHits}次
- 缓存未命中: ${this.cacheMisses}次
    `.trim()
  }
}

// 创建全局实例
export const shareholderResearchPerformanceMonitor = new ShareholderResearchPerformanceMonitor()

/**
 * 性能装饰器
 */
export function measureShareholderResearchPerformance(_target: any, _propertyName: string, descriptor: PropertyDescriptor) {
  const method = descriptor.value

  descriptor.value = function (...args: any[]) {
    const start = performance.now()
    const result = method.apply(this, args)
    const end = performance.now()
    
    shareholderResearchPerformanceMonitor.recordParseTime(end - start)
    
    return result
  }

  return descriptor
}

/**
 * 渲染性能监控
 */
export function measureShareholderRenderPerformance<T extends (...args: any[]) => any>(fn: T): T {
  return ((...args: any[]) => {
    const start = performance.now()
    const result = fn(...args)
    const end = performance.now()
    
    shareholderResearchPerformanceMonitor.recordRenderTime(end - start)
    
    return result
  }) as T
}

/**
 * API请求性能监控
 */
export function measureShareholderApiPerformance<T extends (...args: any[]) => any>(fn: T): T {
  return ((...args: any[]) => {
    const start = performance.now()
    const result = fn(...args)
    const end = performance.now()
    
    shareholderResearchPerformanceMonitor.recordApiRequestTime(end - start)
    
    return result
  }) as T
}

/**
 * 组件加载性能监控
 */
export function measureShareholderComponentLoadTime<T extends (...args: any[]) => any>(fn: T): T {
  return ((...args: any[]) => {
    const start = performance.now()
    const result = fn(...args)
    const end = performance.now()
    
    shareholderResearchPerformanceMonitor.recordComponentLoadTime(end - start)
    
    return result
  }) as T
}