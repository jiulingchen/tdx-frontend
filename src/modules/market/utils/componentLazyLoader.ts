/**
 * 组件懒加载管理器
 * 为经营分析Tab提供智能的组件懒加载策略
 */

import { defineAsyncComponent, type Component } from 'vue'

interface LazyLoadConfig {
  delay?: number
  timeout?: number
  loadingComponent?: Component
  errorComponent?: Component
  retryCount?: number
  retryDelay?: number
}

interface LazyLoadStats {
  loadedComponents: Set<string>
  failedComponents: Set<string>
  loadTimes: Map<string, number>
  retryCounts: Map<string, number>
}

class ComponentLazyLoader {
  private config: LazyLoadConfig
  private stats: LazyLoadStats
  private loadingPromises = new Map<string, Promise<Component>>()

  constructor(config: LazyLoadConfig = {}) {
    this.config = {
      delay: 200,
      timeout: 10000,
      retryCount: 3,
      retryDelay: 1000,
      ...config
    }
    
    this.stats = {
      loadedComponents: new Set(),
      failedComponents: new Set(),
      loadTimes: new Map(),
      retryCounts: new Map()
    }
  }

  /**
   * 创建懒加载组件
   */
  createLazyComponent(
    name: string,
    importFn: () => Promise<any>,
    priority: 'high' | 'medium' | 'low' = 'medium'
  ): Component {
    const startTime = performance.now()
    
    return defineAsyncComponent({
      loader: async () => {
        try {
          // 检查是否已经在加载中
          if (this.loadingPromises.has(name)) {
            return await this.loadingPromises.get(name)!
          }

          // 创建加载Promise
          const loadPromise = this.loadWithRetry(name, importFn)
          this.loadingPromises.set(name, loadPromise)

          const component = await loadPromise
          
          // 记录成功加载
          const loadTime = performance.now() - startTime
          this.stats.loadedComponents.add(name)
          this.stats.loadTimes.set(name, loadTime)
          this.loadingPromises.delete(name)
          
          return component
        } catch (error) {
          this.stats.failedComponents.add(name)
          this.loadingPromises.delete(name)
          throw error
        }
      },
      delay: this.getDelayByPriority(priority),
      timeout: this.config.timeout,
      loadingComponent: this.config.loadingComponent,
      errorComponent: this.config.errorComponent
    })
  }

  /**
   * 带重试的加载函数
   */
  private async loadWithRetry(
    name: string,
    importFn: () => Promise<any>
  ): Promise<Component> {
    let lastError: Error | null = null
    
    for (let attempt = 1; attempt <= this.config.retryCount!; attempt++) {
      try {
        const component = await importFn()
        return component.default || component
      } catch (error) {
        lastError = error as Error
        this.stats.retryCounts.set(name, attempt)
        
        if (attempt < this.config.retryCount!) {
          // 等待重试延迟
          await new Promise(resolve => 
            setTimeout(resolve, this.config.retryDelay! * attempt)
          )
        }
      }
    }
    
    throw lastError || new Error(`Failed to load component ${name}`)
  }

  /**
   * 根据优先级获取延迟时间
   */
  private getDelayByPriority(priority: 'high' | 'medium' | 'low'): number {
    switch (priority) {
      case 'high':
        return 0
      case 'medium':
        return this.config.delay!
      case 'low':
        return this.config.delay! * 2
      default:
        return this.config.delay!
    }
  }

  /**
   * 预加载组件
   */
  async preloadComponent(name: string, importFn: () => Promise<any>): Promise<void> {
    if (this.stats.loadedComponents.has(name) || this.loadingPromises.has(name)) {
      return
    }

    try {
      const component = await this.loadWithRetry(name, importFn)
      this.stats.loadedComponents.add(name)
    } catch (error) {
      // 预加载失败不影响主功能
    }
  }

  /**
   * 批量预加载组件
   */
  async preloadComponents(
    components: Array<{ name: string; importFn: () => Promise<any> }>
  ): Promise<void> {
    const promises = components.map(({ name, importFn }) =>
      this.preloadComponent(name, importFn)
    )
    
    await Promise.allSettled(promises)
  }

  /**
   * 获取加载统计
   */
  getStats() {
    const totalLoadTime = Array.from(this.stats.loadTimes.values())
      .reduce((sum, time) => sum + time, 0)
    const avgLoadTime = this.stats.loadTimes.size > 0 
      ? totalLoadTime / this.stats.loadTimes.size 
      : 0

    return {
      loadedCount: this.stats.loadedComponents.size,
      failedCount: this.stats.failedComponents.size,
      totalLoadTime,
      avgLoadTime,
      loadedComponents: Array.from(this.stats.loadedComponents),
      failedComponents: Array.from(this.stats.failedComponents),
      retryCounts: Object.fromEntries(this.stats.retryCounts)
    }
  }

  /**
   * 检查组件是否已加载
   */
  isLoaded(name: string): boolean {
    return this.stats.loadedComponents.has(name)
  }

  /**
   * 检查组件是否加载失败
   */
  isFailed(name: string): boolean {
    return this.stats.failedComponents.has(name)
  }

  /**
   * 重置统计
   */
  reset() {
    this.stats = {
      loadedComponents: new Set(),
      failedComponents: new Set(),
      loadTimes: new Map(),
      retryCounts: new Map()
    }
    this.loadingPromises.clear()
  }
}

// 创建全局实例
export const componentLazyLoader = new ComponentLazyLoader({
  delay: 200,
  timeout: 10000,
  retryCount: 3,
  retryDelay: 1000
})

// 懒加载工具函数
export const lazyLoadUtils = {
  /**
   * 创建高优先级懒加载组件
   */
  createHighPriorityComponent(name: string, importFn: () => Promise<any>) {
    return componentLazyLoader.createLazyComponent(name, importFn, 'high')
  },

  /**
   * 创建中等优先级懒加载组件
   */
  createMediumPriorityComponent(name: string, importFn: () => Promise<any>) {
    return componentLazyLoader.createLazyComponent(name, importFn, 'medium')
  },

  /**
   * 创建低优先级懒加载组件
   */
  createLowPriorityComponent(name: string, importFn: () => Promise<any>) {
    return componentLazyLoader.createLazyComponent(name, importFn, 'low')
  },

  /**
   * 预加载经营分析相关组件
   */
  async preloadBusinessAnalysisComponents() {
    const components = [
      {
        name: 'MainBusinessSection',
        importFn: () => import('@/components/Market/BusinessAnalysis/MainBusinessSection.vue')
      },
      {
        name: 'BusinessCompositionSection',
        importFn: () => import('@/components/Market/BusinessAnalysis/BusinessCompositionSection.vue')
      },
      {
        name: 'BusinessInvestmentSection',
        importFn: () => import('@/components/Market/BusinessAnalysis/BusinessInvestmentSection.vue')
      },
      {
        name: 'RelatedCompaniesSection',
        importFn: () => import('@/components/Market/BusinessAnalysis/RelatedCompaniesSection.vue')
      }
    ]

    await componentLazyLoader.preloadComponents(components)
  }
}
