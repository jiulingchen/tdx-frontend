/**
 * 性能监控工具
 */

interface PerformanceEntry {
  name: string
  startTime: number
  endTime?: number
  duration?: number
}

class PerformanceMonitor {
  private entries: Map<string, PerformanceEntry> = new Map()
  private enabled: boolean = import.meta.env.MODE === 'development'

  /**
   * 开始性能监控
   */
  start(name: string): void {
    if (!this.enabled) return
    
    this.entries.set(name, {
      name,
      startTime: performance.now()
    })
  }

  /**
   * 结束性能监控
   */
  end(name: string): number | undefined {
    if (!this.enabled) return undefined
    
    const entry = this.entries.get(name)
    if (!entry) {
      console.warn(`Performance entry "${name}" not found`)
      return undefined
    }

    const endTime = performance.now()
    const duration = endTime - entry.startTime

    entry.endTime = endTime
    entry.duration = duration

    // 性能监控完成，可在需要时添加日志记录

    this.entries.delete(name)
    return duration
  }

  /**
   * 测量函数执行时间
   */
  measure<T>(name: string, fn: () => T): T {
    this.start(name)
    try {
      const result = fn()
      this.end(name)
      return result
    } catch (error) {
      this.end(name)
      throw error
    }
  }

  /**
   * 测量异步函数执行时间
   */
  async measureAsync<T>(name: string, fn: () => Promise<T>): Promise<T> {
    this.start(name)
    try {
      const result = await fn()
      this.end(name)
      return result
    } catch (error) {
      this.end(name)
      throw error
    }
  }

  /**
   * 获取所有性能条目
   */
  getEntries(): PerformanceEntry[] {
    return Array.from(this.entries.values())
  }

  /**
   * 清理所有条目
   */
  clear(): void {
    this.entries.clear()
  }
}

// 导出单例实例
export const performanceMonitor = new PerformanceMonitor()

// 导出装饰器
export function measurePerformance(name?: string) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value
    const methodName = name || `${target.constructor.name}.${propertyKey}`

    descriptor.value = function (...args: any[]) {
      return performanceMonitor.measure(methodName, () => originalMethod.apply(this, args))
    }

    return descriptor
  }
}

// 导出异步装饰器
export function measureAsyncPerformance(name?: string) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value
    const methodName = name || `${target.constructor.name}.${propertyKey}`

    descriptor.value = function (...args: any[]) {
      return performanceMonitor.measureAsync(methodName, () => originalMethod.apply(this, args))
    }

    return descriptor
  }
}
