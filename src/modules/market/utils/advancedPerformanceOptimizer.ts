/**
 * 高级性能优化工具
 * 用于经营分析Tab的深度性能优化
 */

interface PerformanceMetrics {
  renderTime: number
  memoryUsage: number
  domNodes: number
  eventListeners: number
  cacheHitRate: number
  componentUpdates: number
}

interface OptimizationSuggestion {
  type: 'critical' | 'warning' | 'info'
  title: string
  description: string
  impact: 'high' | 'medium' | 'low'
  action: string
}

class AdvancedPerformanceOptimizer {
  private metrics: PerformanceMetrics = {
    renderTime: 0,
    memoryUsage: 0,
    domNodes: 0,
    eventListeners: 0,
    cacheHitRate: 0,
    componentUpdates: 0
  }

  private updateCount = 0
  private startTime = 0
  private observer: PerformanceObserver | null = null

  /**
   * 开始性能监控
   */
  startMonitoring() {
    this.startTime = performance.now()
    
    // 监控渲染性能
    if ('PerformanceObserver' in window) {
      this.observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'measure') {
            this.metrics.renderTime = entry.duration
          }
        }
      })
      this.observer.observe({ entryTypes: ['measure'] })
    }

    // 监控内存使用
    this.monitorMemoryUsage()
    
    // 监控DOM节点数量
    this.monitorDOMNodes()
    
    // 监控事件监听器
    this.monitorEventListeners()
  }

  /**
   * 停止性能监控
   */
  stopMonitoring() {
    if (this.observer) {
      this.observer.disconnect()
      this.observer = null
    }
  }

  /**
   * 监控内存使用
   */
  private monitorMemoryUsage() {
    if ('memory' in performance) {
      const memory = (performance as any).memory
      this.metrics.memoryUsage = memory.usedJSHeapSize / 1024 / 1024 // MB
    }
  }

  /**
   * 监控DOM节点数量
   */
  private monitorDOMNodes() {
    this.metrics.domNodes = document.querySelectorAll('*').length
  }

  /**
   * 监控事件监听器数量
   */
  private monitorEventListeners() {
    // 这是一个简化的实现，实际的事件监听器监控需要更复杂的逻辑
    this.metrics.eventListeners = document.querySelectorAll('[onclick], [onchange], [oninput]').length
  }

  /**
   * 记录组件更新
   */
  recordComponentUpdate() {
    this.updateCount++
    this.metrics.componentUpdates = this.updateCount
  }

  /**
   * 记录缓存命中
   */
  recordCacheHit() {
    // 这里需要与缓存系统集成
    this.metrics.cacheHitRate = Math.min(100, this.metrics.cacheHitRate + 1)
  }

  /**
   * 获取性能指标
   */
  getMetrics(): PerformanceMetrics {
    return { ...this.metrics }
  }

  /**
   * 获取优化建议
   */
  getOptimizationSuggestions(): OptimizationSuggestion[] {
    const suggestions: OptimizationSuggestion[] = []

    // 渲染时间优化建议
    if (this.metrics.renderTime > 100) {
      suggestions.push({
        type: 'critical',
        title: '渲染时间过长',
        description: `当前渲染时间为 ${this.metrics.renderTime.toFixed(2)}ms，超过100ms阈值`,
        impact: 'high',
        action: '建议使用虚拟滚动、分页加载或组件懒加载'
      })
    }

    // 内存使用优化建议
    if (this.metrics.memoryUsage > 50) {
      suggestions.push({
        type: 'warning',
        title: '内存使用过高',
        description: `当前内存使用为 ${this.metrics.memoryUsage.toFixed(2)}MB`,
        impact: 'medium',
        action: '建议清理不必要的缓存和事件监听器'
      })
    }

    // DOM节点优化建议
    if (this.metrics.domNodes > 1000) {
      suggestions.push({
        type: 'warning',
        title: 'DOM节点过多',
        description: `当前DOM节点数量为 ${this.metrics.domNodes}`,
        impact: 'medium',
        action: '建议使用虚拟DOM或减少不必要的DOM元素'
      })
    }

    // 组件更新优化建议
    if (this.metrics.componentUpdates > 50) {
      suggestions.push({
        type: 'info',
        title: '组件更新频繁',
        description: `组件已更新 ${this.metrics.componentUpdates} 次`,
        impact: 'low',
        action: '建议优化响应式数据结构和计算属性'
      })
    }

    // 缓存命中率优化建议
    if (this.metrics.cacheHitRate < 70) {
      suggestions.push({
        type: 'info',
        title: '缓存命中率较低',
        description: `当前缓存命中率为 ${this.metrics.cacheHitRate}%`,
        impact: 'low',
        action: '建议优化缓存策略和预加载机制'
      })
    }

    return suggestions
  }

  /**
   * 生成性能报告
   */
  generatePerformanceReport(): string {
    const metrics = this.getMetrics()
    const suggestions = this.getOptimizationSuggestions()
    
    let report = `
=== 经营分析Tab性能报告 ===

📊 性能指标:
- 渲染时间: ${metrics.renderTime.toFixed(2)}ms
- 内存使用: ${metrics.memoryUsage.toFixed(2)}MB
- DOM节点数: ${metrics.domNodes}
- 事件监听器: ${metrics.eventListeners}
- 缓存命中率: ${metrics.cacheHitRate}%
- 组件更新次数: ${metrics.componentUpdates}

🎯 优化建议 (${suggestions.length}条):
`

    suggestions.forEach((suggestion, index) => {
      const icon = suggestion.type === 'critical' ? '🔴' : 
                   suggestion.type === 'warning' ? '🟡' : '🔵'
      report += `
${index + 1}. ${icon} ${suggestion.title} (${suggestion.impact}影响)
   ${suggestion.description}
   建议: ${suggestion.action}
`
    })

    return report
  }

  /**
   * 检查性能是否达标
   */
  isPerformanceOptimal(): boolean {
    return (
      this.metrics.renderTime < 50 &&
      this.metrics.memoryUsage < 30 &&
      this.metrics.domNodes < 500 &&
      this.metrics.cacheHitRate > 80
    )
  }

  /**
   * 重置指标
   */
  reset() {
    this.metrics = {
      renderTime: 0,
      memoryUsage: 0,
      domNodes: 0,
      eventListeners: 0,
      cacheHitRate: 0,
      componentUpdates: 0
    }
    this.updateCount = 0
    this.startTime = 0
  }
}

// 创建全局实例
export const advancedPerformanceOptimizer = new AdvancedPerformanceOptimizer()

// 性能优化工具函数
export const performanceUtils = {
  /**
   * 防抖函数
   */
  debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let timeout: NodeJS.Timeout
    return (...args: Parameters<T>) => {
      clearTimeout(timeout)
      timeout = setTimeout(() => func.apply(this, args), wait)
    }
  },

  /**
   * 节流函数
   */
  throttle<T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): (...args: Parameters<T>) => void {
    let inThrottle: boolean
    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func.apply(this, args)
        inThrottle = true
        setTimeout(() => inThrottle = false, limit)
      }
    }
  },

  /**
   * 批量DOM更新
   */
  batchDOMUpdates(updates: (() => void)[]) {
    requestAnimationFrame(() => {
      updates.forEach(update => update())
    })
  },

  /**
   * 延迟执行
   */
  defer(callback: () => void) {
    setTimeout(callback, 0)
  },

  /**
   * 空闲时执行
   */
  idle(callback: () => void) {
    if ('requestIdleCallback' in window) {
      requestIdleCallback(callback)
    } else {
      setTimeout(callback, 1)
    }
  }
}
