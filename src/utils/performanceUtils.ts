/**
 * 性能监控和测试工具
 */

interface PerformanceMetrics {
  componentLoadTime: number
  dataFetchTime: number
  parseTime: number
  renderTime: number
  cacheHitRate: number
  memoryUsage: number
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics = {
    componentLoadTime: 0,
    dataFetchTime: 0,
    parseTime: 0,
    renderTime: 0,
    cacheHitRate: 0,
    memoryUsage: 0
  }

  private timers: Map<string, number> = new Map()
  private cacheStats = { hits: 0, misses: 0 }

  /**
   * 开始计时
   */
  startTimer(name: string): void {
    this.timers.set(name, performance.now())
  }

  /**
   * 结束计时
   */
  endTimer(name: string): number {
    const startTime = this.timers.get(name)
    if (!startTime) return 0
    
    const duration = performance.now() - startTime
    this.timers.delete(name)
    return duration
  }

  /**
   * 记录组件加载时间
   */
  recordComponentLoad(duration: number): void {
    this.metrics.componentLoadTime = duration
  }

  /**
   * 记录数据获取时间
   */
  recordDataFetch(duration: number): void {
    this.metrics.dataFetchTime = duration
  }

  /**
   * 记录解析时间
   */
  recordParseTime(duration: number): void {
    this.metrics.parseTime = duration
  }

  /**
   * 记录渲染时间
   */
  recordRenderTime(duration: number): void {
    this.metrics.renderTime = duration
  }

  /**
   * 记录缓存命中
   */
  recordCacheHit(): void {
    this.cacheStats.hits++
    this.updateCacheHitRate()
  }

  /**
   * 记录缓存未命中
   */
  recordCacheMiss(): void {
    this.cacheStats.misses++
    this.updateCacheHitRate()
  }

  /**
   * 更新缓存命中率
   */
  private updateCacheHitRate(): void {
    const total = this.cacheStats.hits + this.cacheStats.misses
    this.metrics.cacheHitRate = total > 0 ? (this.cacheStats.hits / total) * 100 : 0
  }

  /**
   * 获取内存使用情况
   */
  getMemoryUsage(): number {
    if ('memory' in performance) {
      const memory = (performance as any).memory
      return memory.usedJSHeapSize / 1024 / 1024 // MB
    }
    return 0
  }

  /**
   * 获取性能报告
   */
  getReport(): PerformanceMetrics {
    this.metrics.memoryUsage = this.getMemoryUsage()
    return { ...this.metrics }
  }

  /**
   * 重置指标
   */
  reset(): void {
    this.metrics = {
      componentLoadTime: 0,
      dataFetchTime: 0,
      parseTime: 0,
      renderTime: 0,
      cacheHitRate: 0,
      memoryUsage: 0
    }
    this.cacheStats = { hits: 0, misses: 0 }
    this.timers.clear()
  }

  /**
   * 性能测试：测试数据解析性能
   */
  async testParsePerformance(content: string, parseFunction: (content: string) => any): Promise<{
    duration: number
    result: any
    memoryBefore: number
    memoryAfter: number
  }> {
    const memoryBefore = this.getMemoryUsage()
    this.startTimer('parse')
    
    const result = parseFunction(content)
    
    const duration = this.endTimer('parse')
    const memoryAfter = this.getMemoryUsage()
    
    return {
      duration,
      result,
      memoryBefore,
      memoryAfter
    }
  }

  /**
   * 性能测试：测试组件渲染性能
   */
  async testRenderPerformance(renderFunction: () => void): Promise<{
    duration: number
    memoryBefore: number
    memoryAfter: number
  }> {
    const memoryBefore = this.getMemoryUsage()
    this.startTimer('render')
    
    renderFunction()
    
    const duration = this.endTimer('render')
    const memoryAfter = this.getMemoryUsage()
    
    return {
      duration,
      memoryBefore,
      memoryAfter
    }
  }
}

// 创建全局性能监控实例
export const performanceMonitor = new PerformanceMonitor()

/**
 * 性能装饰器：自动测量函数执行时间
 */
export function measurePerformance<T extends (...args: any[]) => any>(
  fn: T,
  name: string
): T {
  return ((...args: any[]) => {
    performanceMonitor.startTimer(name)
    const result = fn(...args)
    const duration = performanceMonitor.endTimer(name)
    
    // 根据函数名记录到相应的指标
    if (name.includes('parse')) {
      performanceMonitor.recordParseTime(duration)
    } else if (name.includes('fetch')) {
      performanceMonitor.recordDataFetch(duration)
    } else if (name.includes('render')) {
      performanceMonitor.recordRenderTime(duration)
    }
    
    return result
  }) as T
}

/**
 * 性能测试工具
 */
export class PerformanceTester {
  /**
   * 测试大数据集解析性能
   */
  static async testLargeDatasetParse(
    parseFunction: (content: string) => any,
    datasetSize: number = 1000
  ): Promise<{
    averageTime: number
    totalTime: number
    memoryUsage: number
  }> {
    const testData = '测试数据'.repeat(datasetSize)
    const iterations = 10
    const times: number[] = []
    
    for (let i = 0; i < iterations; i++) {
      const result = await performanceMonitor.testParsePerformance(testData, parseFunction)
      times.push(result.duration)
    }
    
    const averageTime = times.reduce((a, b) => a + b, 0) / times.length
    const totalTime = times.reduce((a, b) => a + b, 0)
    const memoryUsage = performanceMonitor.getMemoryUsage()
    
    return {
      averageTime,
      totalTime,
      memoryUsage
    }
  }

  /**
   * 测试缓存性能
   */
  static testCachePerformance(
    cacheFunction: (key: string) => any,
    missFunction: (key: string) => any,
    testKeys: string[]
  ): {
    cacheHitTime: number
    cacheMissTime: number
    performanceGain: number
  } {
    // 测试缓存命中
    const hitStart = performance.now()
    testKeys.forEach(key => cacheFunction(key))
    const hitTime = performance.now() - hitStart
    
    // 测试缓存未命中
    const missStart = performance.now()
    testKeys.forEach(key => missFunction(key))
    const missTime = performance.now() - missStart
    
    const performanceGain = ((missTime - hitTime) / missTime) * 100
    
    return {
      cacheHitTime: hitTime,
      cacheMissTime: missTime,
      performanceGain
    }
  }
}

/**
 * 性能优化建议
 */
export class PerformanceOptimizer {
  /**
   * 分析性能瓶颈并提供建议
   */
  static analyzePerformance(metrics: PerformanceMetrics): string[] {
    const suggestions: string[] = []
    
    if (metrics.componentLoadTime > 100) {
      suggestions.push('组件加载时间过长，建议使用懒加载或代码分割')
    }
    
    if (metrics.dataFetchTime > 500) {
      suggestions.push('数据获取时间过长，建议优化API或增加缓存')
    }
    
    if (metrics.parseTime > 200) {
      suggestions.push('数据解析时间过长，建议优化正则表达式或使用Web Workers')
    }
    
    if (metrics.renderTime > 100) {
      suggestions.push('渲染时间过长，建议使用虚拟滚动或减少DOM操作')
    }
    
    if (metrics.cacheHitRate < 50) {
      suggestions.push('缓存命中率较低，建议优化缓存策略')
    }
    
    if (metrics.memoryUsage > 100) {
      suggestions.push('内存使用过高，建议检查内存泄漏或优化数据结构')
    }
    
    return suggestions
  }
}
