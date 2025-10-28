/**
 * 优化的高层治理数据管理 Composable
 * 提供高性能的数据获取、缓存和渲染优化
 */
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { MarketApiService } from '../marketApiService'
import { parseExecutiveGovernanceOptimized } from '../parsers/executiveGovernanceParserOptimized'
import type { 
  ExecutiveGovernanceData, 
  ExecutiveGovernanceSectionProps 
} from '../types/executiveGovernanceTypes'

// 全局缓存管理器
class ExecutiveGovernanceCache {
  private cache = new Map<string, CacheItem>()
  private readonly CACHE_DURATION = 5 * 60 * 1000 // 5分钟
  private readonly MAX_CACHE_SIZE = 50 // 最大缓存条目数

  private getCacheKey(symbol: string, market: string, limit: number): string {
    return `executive-${symbol}-${market}-${limit}`
  }

  get(symbol: string, market: string, limit: number): CacheItem | null {
    const key = this.getCacheKey(symbol, market, limit)
    const item = this.cache.get(key)
    
    if (!item) return null
    
    // 检查是否过期
    if (Date.now() - item.timestamp > this.CACHE_DURATION) {
      this.cache.delete(key)
      return null
    }
    
    return item
  }

  set(symbol: string, market: string, limit: number, data: ExecutiveGovernanceData | null, rawContent: string): void {
    const key = this.getCacheKey(symbol, market, limit)
    
    // 清理过期缓存
    this.cleanExpiredCache()
    
    // 如果缓存已满，删除最旧的条目
    if (this.cache.size >= this.MAX_CACHE_SIZE) {
      const oldestKey = this.cache.keys().next().value
      if (oldestKey) {
        this.cache.delete(oldestKey)
      }
    }
    
    this.cache.set(key, {
      data,
      rawContent,
      timestamp: Date.now()
    })
  }

  delete(symbol: string, market: string, limit: number): void {
    const key = this.getCacheKey(symbol, market, limit)
    this.cache.delete(key)
  }

  private cleanExpiredCache(): void {
    const now = Date.now()
    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp > this.CACHE_DURATION) {
        this.cache.delete(key)
      }
    }
  }

  clear(): void {
    this.cache.clear()
  }
}

interface CacheItem {
  data: ExecutiveGovernanceData | null
  rawContent: string
  timestamp: number
}

// 请求管理器 - 防止重复请求
class RequestManager {
  private pendingRequests = new Map<string, Promise<any>>()

  async request<T>(key: string, requestFn: () => Promise<T>): Promise<T> {
    // 如果已有相同请求在进行中，返回该请求的Promise
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key)!
    }

    const promise = requestFn().finally(() => {
      this.pendingRequests.delete(key)
    })

    this.pendingRequests.set(key, promise)
    return promise
  }

  cancel(key: string): void {
    this.pendingRequests.delete(key)
  }

  clear(): void {
    this.pendingRequests.clear()
  }
}

// 性能监控器
class PerformanceMonitor {
  private metrics = new Map<string, number[]>()
  
  start(label: string): void {
    performance.mark(`${label}-start`)
  }
  
  end(label: string): number {
    performance.mark(`${label}-end`)
    performance.measure(label, `${label}-start`, `${label}-end`)
    
    const measure = performance.getEntriesByName(label)[0]
    const duration = measure ? measure.duration : 0
    
    // 记录性能指标
    if (!this.metrics.has(label)) {
      this.metrics.set(label, [])
    }
    this.metrics.get(label)!.push(duration)
    
    // 清理性能标记
    performance.clearMarks(`${label}-start`)
    performance.clearMarks(`${label}-end`)
    performance.clearMeasures(label)
    
    return duration
  }
  
  getAverageTime(label: string): number {
    const times = this.metrics.get(label) || []
    return times.length > 0 ? times.reduce((sum, time) => sum + time, 0) / times.length : 0
  }
  
  getMetrics(): Record<string, { average: number, count: number }> {
    const result: Record<string, { average: number, count: number }> = {}
    for (const [label, times] of this.metrics.entries()) {
      result[label] = {
        average: times.reduce((sum, time) => sum + time, 0) / times.length,
        count: times.length
      }
    }
    return result
  }
}

// 全局实例
const cache = new ExecutiveGovernanceCache()
const requestManager = new RequestManager()
const performanceMonitor = new PerformanceMonitor()

/**
 * 使用优化的高层治理数据
 */
export function useExecutiveGovernanceOptimized(props: ExecutiveGovernanceSectionProps) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<ExecutiveGovernanceData | null>(null)
  const rawContent = ref('')
  const loadingProgress = ref(0)
  
  // 请求状态管理
  const requestInProgress = ref(false)
  const lastRequestKey = ref<string>('')
  
  // 防抖定时器
  let debounceTimer: number | null = null

  /**
   * 优化的数据解析函数
   */
  const parseDataOptimized = async (content: string): Promise<ExecutiveGovernanceData> => {
    performanceMonitor.start('data-parsing')
    
    try {
      await nextTick()
      
      if (!content || content.trim() === '') {
        return {
          symbol: props.symbol || '',
          companyName: '',
          updateDate: '',
          executives: [],
          boardMembers: [],
          supervisoryMembers: [],
          boardSize: 0,
          independentDirectorCount: 0,
          supervisorySize: 0,
          averageAge: 0,
          averageSalary: ''
        }
      }
      
      const parsedData = parseExecutiveGovernanceOptimized(content)
      performanceMonitor.end('data-parsing')
      
      return parsedData
    } catch (err) {
      performanceMonitor.end('data-parsing')
      throw new Error('数据解析失败')
    }
  }

  /**
   * 获取高层治理数据
   */
  const fetchData = async (): Promise<void> => {
    if (!props.symbol || !props.market) {
      error.value = '股票代码和市场参数不能为空'
      return
    }

    const requestKey = `${props.symbol}-${props.market}-${props.limit}`
    
    // 检查是否已有相同请求在进行中
    if (requestInProgress.value && lastRequestKey.value === requestKey) {
      return
    }

    // 检查缓存
    const cached = cache.get(props.symbol, props.market, props.limit || 1)
    if (cached) {
      data.value = cached.data
      rawContent.value = cached.rawContent
      return
    }


    // 使用请求管理器防止重复请求
    try {
      await requestManager.request(requestKey, async () => {
        requestInProgress.value = true
        lastRequestKey.value = requestKey
        loading.value = true
        error.value = null
        loadingProgress.value = 0

        performanceMonitor.start('api-request')

        const response = await MarketApiService.executiveGovernance.getExecutiveGovernance({
          symbol: props.symbol,
          market: props.market,
          limit: props.limit || 1
        })

        performanceMonitor.end('api-request')

        // 统一响应结构处理
        const respAny: any = response as any
        const unifiedContent: string = respAny?.data?.content ?? respAny?.items?.[0]?.content ?? ''
        const unifiedOk: boolean = Boolean(respAny?.success ?? true)

        if (unifiedOk && unifiedContent) {
          rawContent.value = unifiedContent
          
          // 分步更新进度
          loadingProgress.value = 50
          await nextTick()
          
          const parsedData = await parseDataOptimized(unifiedContent)
          data.value = parsedData
          
          loadingProgress.value = 100
          
          // 缓存数据
          cache.set(props.symbol, props.market, props.limit || 1, parsedData, unifiedContent)
        } else if (unifiedOk && !unifiedContent) {
          // API返回成功但content为空，返回空数据而不是错误
          const emptyData = {
            symbol: props.symbol || '',
            companyName: '',
            updateDate: '',
            executives: [],
            boardMembers: [],
            supervisoryMembers: [],
            boardSize: 0,
            independentDirectorCount: 0,
            supervisorySize: 0,
            averageAge: 0,
            averageSalary: ''
          }
          data.value = emptyData
          rawContent.value = ''
          
          // 缓存空数据
          cache.set(props.symbol, props.market, props.limit || 1, emptyData, '')
        } else {
          error.value = respAny?.message || '获取高层治理数据失败'
        }
      })
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取高层治理数据时发生未知错误'
    } finally {
      loading.value = false
      requestInProgress.value = false
      lastRequestKey.value = ''
      loadingProgress.value = 0
    }
  }

  /**
   * 刷新数据
   */
  const refresh = async (): Promise<void> => {
    cache.delete(props.symbol, props.market, props.limit || 1)
    await fetchData()
  }

  /**
   * 防抖获取数据
   */
  const debouncedFetchData = (): void => {
    if (debounceTimer) {
      clearTimeout(debounceTimer)
    }
    
    debounceTimer = setTimeout(() => {
      fetchData()
    }, 300)
  }

  // 监听props变化
  watch(
    () => [props.symbol, props.market, props.limit],
    () => {
      debouncedFetchData()
    },
    { immediate: false }
  )

  // 组件挂载时自动获取数据
  onMounted(() => {
    if (props.symbol && props.market) {
      nextTick(() => {
        fetchData().catch(() => {
          error.value = '数据加载失败'
        })
      })
    } else if (props.symbol === '') {
      // 当symbol为空字符串时，这是正常的初始状态，不需要警告
    } else {
      // 只有在symbol为null或undefined时才显示警告
    }
  })

  // 计算属性
  const hasData = computed(() => {
    if (!data.value) return false
    
    return (
      data.value.executives.length > 0 ||
      data.value.boardMembers.length > 0 ||
      data.value.supervisoryMembers.length > 0 ||
      (data.value.updateDate && data.value.updateDate.trim() !== '')
    )
  })

  const executivesCount = computed(() => data.value?.executives.length || 0)
  const boardMembersCount = computed(() => data.value?.boardMembers.length || 0)
  const supervisoryMembersCount = computed(() => data.value?.supervisoryMembers.length || 0)

  return {
    loading,
    error,
    data,
    rawContent,
    loadingProgress,
    refresh,
    hasData,
    executivesCount,
    boardMembersCount,
    supervisoryMembersCount,
    // 性能监控方法
    getPerformanceMetrics: () => performanceMonitor.getMetrics(),
    clearCache: () => cache.clear(),
    cancelRequests: () => requestManager.clear()
  }
}

// 导出工具函数
export const executiveGovernanceUtils = {
  clearCache: () => cache.clear(),
  getPerformanceMetrics: () => performanceMonitor.getMetrics(),
  cancelAllRequests: () => requestManager.clear()
}
