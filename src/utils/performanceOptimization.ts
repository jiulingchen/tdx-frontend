/**
 * 主力追踪性能优化工具
 */
import { ref, nextTick, computed } from 'vue'

// 防抖函数
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null
  
  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout)
    }
    
    timeout = setTimeout(() => {
      func(...args)
    }, wait)
  }
}

// 节流函数
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => {
        inThrottle = false
      }, limit)
    }
  }
}

// 数据预加载管理器
export class DataPreloader {
  private cache = new Map<string, any>()
  private loading = new Set<string>()
  
  async preload<T>(
    key: string,
    loader: () => Promise<T>,
    ttl: number = 5 * 60 * 1000 // 5分钟
  ): Promise<T> {
    // 检查缓存
    const cached = this.cache.get(key)
    if (cached && Date.now() - cached.timestamp < ttl) {
      return cached.data
    }
    
    // 检查是否正在加载
    if (this.loading.has(key)) {
      // 等待加载完成
      return new Promise((resolve) => {
        const checkLoading = () => {
          if (!this.loading.has(key)) {
            const result = this.cache.get(key)
            resolve(result ? result.data : null)
          } else {
            setTimeout(checkLoading, 50)
          }
        }
        checkLoading()
      })
    }
    
    // 开始加载
    this.loading.add(key)
    try {
      const data = await loader()
      this.cache.set(key, {
        data,
        timestamp: Date.now()
      })
      return data
    } finally {
      this.loading.delete(key)
    }
  }
  
  clear(key?: string) {
    if (key) {
      this.cache.delete(key)
    } else {
      this.cache.clear()
    }
  }
}

// 虚拟滚动工具
export function useVirtualScroll(
  items: any[],
  itemHeight: number,
  containerHeight: number
) {
  const scrollTop = ref(0)
  
  const visibleItems = computed(() => {
    const start = Math.floor(scrollTop.value / itemHeight)
    const end = Math.min(
      start + Math.ceil(containerHeight / itemHeight) + 1,
      items.length
    )
    
    return items.slice(start, end).map((item, index) => ({
      ...item,
      index: start + index,
      top: (start + index) * itemHeight
    }))
  })
  
  const totalHeight = computed(() => items.length * itemHeight)
  
  const updateScrollTop = (newScrollTop: number) => {
    scrollTop.value = newScrollTop
  }
  
  return {
    visibleItems,
    totalHeight,
    updateScrollTop
  }
}

// 性能监控工具
export class PerformanceMonitor {
  private metrics = new Map<string, number[]>()
  
  startTiming(label: string) {
    const start = performance.now()
    return () => {
      const end = performance.now()
      const duration = end - start
      
      if (!this.metrics.has(label)) {
        this.metrics.set(label, [])
      }
      
      const times = this.metrics.get(label)!
      times.push(duration)
      
      // 只保留最近100次记录
      if (times.length > 100) {
        times.shift()
      }
    }
  }
  
  getAverageTime(label: string): number {
    const times = this.metrics.get(label)
    if (!times || times.length === 0) return 0
    
    return times.reduce((sum, time) => sum + time, 0) / times.length
  }
  
  getMetrics() {
    const result: Record<string, { average: number; count: number }> = {}
    
    for (const [label, times] of this.metrics.entries()) {
      result[label] = {
        average: this.getAverageTime(label),
        count: times.length
      }
    }
    
    return result
  }
  
  clear() {
    this.metrics.clear()
  }
}

// 懒加载组件工具
export function useLazyComponent(loader: () => Promise<any>) {
  const component = ref(null)
  const loading = ref(false)
  const error = ref<Error | null>(null)
  
  const load = async () => {
    if (component.value || loading.value) return
    
    loading.value = true
    error.value = null
    
    try {
      const loadedComponent = await loader()
      component.value = loadedComponent
    } catch (err) {
      error.value = err instanceof Error ? err : new Error(String(err))
    } finally {
      loading.value = false
    }
  }
  
  return {
    component,
    loading,
    error,
    load
  }
}

// 批量更新工具
export function useBatchUpdate() {
  const pendingUpdates = ref(new Set<string>())
  const updateQueue = ref<Array<() => void>>([])
  
  const scheduleUpdate = (key: string, updateFn: () => void) => {
    if (pendingUpdates.value.has(key)) return
    
    pendingUpdates.value.add(key)
    updateQueue.value.push(() => {
      updateFn()
      pendingUpdates.value.delete(key)
    })
    
    // 在下一个事件循环中执行批量更新
    nextTick(() => {
      if (updateQueue.value.length > 0) {
        const updates = updateQueue.value.splice(0)
        updates.forEach(update => update())
      }
    })
  }
  
  return {
    scheduleUpdate,
    hasPendingUpdate: (key: string) => pendingUpdates.value.has(key)
  }
}
