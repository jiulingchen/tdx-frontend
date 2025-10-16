import { ref, computed } from 'vue'
import { MarketApiService } from './marketApiService'
import type { DragonTigerListData } from './dragonTigerListParser'
import { parseDragonTigerList } from './dragonTigerListParser'
import { performanceMonitor, measurePerformance } from '../../utils/performanceUtils'
import { dragonTigerPerformanceMonitor } from '../../utils/dragonTigerPerformance'
import { isCanceledError } from '@/utils/errorHandling'

// Props接口定义
interface DragonTigerListProps {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}

// 全局缓存 - 增强版
const cache = new Map<string, { 
  data: DragonTigerListData | null, 
  timestamp: number, 
  loading?: boolean, 
  promise?: Promise<DragonTigerListData | null>,
  error?: string
}>()
const CACHE_DURATION = 5 * 60 * 1000 // 5分钟缓存
const DEBOUNCE_DELAY = 300 // 防抖延迟
const MAX_CACHE_SIZE = 50 // 最大缓存条目数

// 请求去重Map
const pendingRequests = new Map<string, Promise<DragonTigerListData | null>>()

// 清理过期缓存
function cleanupCache() {
  const now = Date.now()
  for (const [key, value] of cache.entries()) {
    if (now - value.timestamp > CACHE_DURATION) {
      cache.delete(key)
    }
  }
  
  // 如果缓存过大，删除最旧的条目
  if (cache.size > MAX_CACHE_SIZE) {
    const entries = Array.from(cache.entries())
    entries.sort((a, b) => a[1].timestamp - b[1].timestamp)
    const toDelete = entries.slice(0, cache.size - MAX_CACHE_SIZE)
    toDelete.forEach(([key]) => cache.delete(key))
  }
}

// 防抖函数
function debounce<T extends (...args: any[]) => any>(func: T, delay: number): T {
  let timeoutId: NodeJS.Timeout
  return ((...args: any[]) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func.apply(null, args), delay)
  }) as T
}

/**
 * 龙虎榜单数据管理 - 高性能优化版
 */
export function useDragonTigerList(props: DragonTigerListProps) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<DragonTigerListData | null>(null)
  const retryCount = ref(0)
  const maxRetries = 3

  /**
   * 获取龙虎榜单数据 - 高性能优化版
   */
  const fetchData = measurePerformance(async (forceRefresh = false): Promise<void> => {
    if (!props.symbol || !props.market) {
      return
    }

    const cacheKey = `${props.symbol}-${props.market}`
    
    // 清理过期缓存
    cleanupCache()
    
    const cached = cache.get(cacheKey)
    
    // 检查缓存是否有效（除非强制刷新）
    if (!forceRefresh && cached && Date.now() - cached.timestamp < CACHE_DURATION && cached.data) {
      performanceMonitor.recordCacheHit()
      dragonTigerPerformanceMonitor.recordCacheHit()
      data.value = cached.data
      error.value = null // 清除之前的错误
      return
    }
    
    // 检查是否有正在进行的相同请求
    if (pendingRequests.has(cacheKey)) {
      try {
        const result = await pendingRequests.get(cacheKey)!
        data.value = result
        return
      } catch (err) {
        // 如果现有请求失败，继续执行新的请求
        pendingRequests.delete(cacheKey)
      }
    }

    performanceMonitor.recordCacheMiss()
    dragonTigerPerformanceMonitor.recordCacheMiss()
    dragonTigerPerformanceMonitor.startTimer('dataFetch')
    loading.value = true
    error.value = null

    // 创建新的请求Promise
    const requestPromise = (async (): Promise<DragonTigerListData | null> => {
      try {
        // 调用真实的API接口
        const result = await MarketApiService.dragonTigerList.getDragonTigerList({
          symbol: props.symbol!,
          market: props.market!,
          limit: props.limit || 1
        })

        // 提取content数据 - 更健壮的提取逻辑
        let content = ''
        
        // 尝试多种可能的数据结构
        if (result.items && Array.isArray(result.items) && result.items.length > 0) {
          const firstItem = result.items[0]
          
          if (firstItem.content) {
            content = firstItem.content
          } else if (firstItem.text) {
            content = firstItem.text
          } else if (firstItem.data) {
            content = firstItem.data
          } else if (firstItem.body) {
            content = firstItem.body
          } else if (firstItem.description) {
            content = firstItem.description
          } else if (typeof firstItem === 'string') {
            content = firstItem
          }
        } else if (result.data && Array.isArray(result.data) && result.data.length > 0) {
          const firstItem = result.data[0]
          if (firstItem.content) {
            content = firstItem.content
          }
        } else if (result.data && (result.data as any).content) {
          content = (result.data as any).content
        } else if ((result as any).content) {
          content = (result as any).content
        } else if (typeof result === 'string') {
          content = result
        } else if (result.data && typeof result.data === 'string') {
          content = result.data
        }

        if (!content) {
          // API返回成功但content为空，返回空数据而不是错误
          const emptyData: DragonTigerListData = {
            marginTradingData: {
              marginBalance: [],
              shortBalance: [],
              totalBalance: [],
              records: []
            },
            fundFlowData: {
              mainFundFlow: [],
              superLargeOrderFlow: [],
              largeOrderFlow: [],
              mediumOrderFlow: [],
              smallOrderFlow: [],
              records: []
            },
            priceChangeData: {
              priceChanges: [],
              consecutiveLimitUpDown: []
            },
            blockTradeData: {
              blockTrades: [],
              blockTradeStats: []
            }
          }
          
          // 更新缓存
          cache.set(cacheKey, {
            data: emptyData,
            timestamp: Date.now()
          })
          
          return emptyData
        }

        // 解析content数据
        const parsedData = parseDragonTigerList(content)
        
        if (!parsedData) {
          error.value = '解析龙虎榜单数据失败'
          return null
        }

        // 更新缓存
        cache.set(cacheKey, {
          data: parsedData,
          timestamp: Date.now()
        })

        // 记录成功获取数据
        performanceMonitor.recordDataFetch('dragonTigerList', true)
        dragonTigerPerformanceMonitor.recordDataFetch(true)
        
        return parsedData
      } catch (err: any) {
        // 增强的错误处理
        if (err.response?.status === 422) {
          error.value = '龙虎榜单功能正在开发中，请稍后再试'
        } else if (err.response?.status === 404) {
          error.value = '未找到该股票的龙虎榜单数据'
        } else if (err.response?.status === 429) {
          error.value = '请求过于频繁，请稍后再试'
        } else if (err.response?.status >= 500) {
          error.value = `服务器暂时不可用 (${err.response.status})，请稍后重试`
        } else if (err.code === 'NETWORK_ERROR' || err.message?.includes('Network Error')) {
          error.value = '网络连接失败，请检查网络连接'
        } else if (err.code === 'TIMEOUT') {
          error.value = '请求超时，请稍后重试'
        } else {
          error.value = err instanceof Error ? err.message : '获取龙虎榜单数据失败'
        }
        
        // 如果是可重试的错误，增加重试计数
        if (err.response?.status >= 500 || err.code === 'NETWORK_ERROR' || err.code === 'TIMEOUT') {
          retryCount.value++
        }
        
        // 记录错误
        performanceMonitor.recordDataFetch('dragonTigerList', false, err.message)
        dragonTigerPerformanceMonitor.recordDataFetch(false, undefined, err.message)
        dragonTigerPerformanceMonitor.recordError(err.message)
        
        return null
      }
    })()

    // 将请求添加到pendingRequests中
    pendingRequests.set(cacheKey, requestPromise)

    try {
      const result = await requestPromise
      data.value = result
      
      // 记录数据获取完成时间
      const fetchTime = dragonTigerPerformanceMonitor.endTimer('dataFetch')
      dragonTigerPerformanceMonitor.recordDataFetch(result !== null, fetchTime)
      
    } catch (err: any) {
      // 忽略请求取消错误（这是正常的去重机制）
      if (isCanceledError(err)) {
        return
      }
      
      // 记录错误时间
      const fetchTime = dragonTigerPerformanceMonitor.endTimer('dataFetch')
      dragonTigerPerformanceMonitor.recordDataFetch(false, fetchTime, err.message)
      
      // 其他错误已经在requestPromise中处理
    } finally {
      loading.value = false
      // 清理pendingRequests
      pendingRequests.delete(cacheKey)
    }
  }, 'fetchData')

  // 重试功能
  const retry = async () => {
    if (retryCount.value < maxRetries) {
      retryCount.value++
      await fetchData(true) // 强制刷新
    }
  }

  // 强制刷新数据
  const forceRefresh = async () => {
    // 清除缓存
    const cacheKey = `${props.symbol}-${props.market}`
    cache.delete(cacheKey)
    await fetchData(true)
  }

  // 重置重试计数
  const resetRetryCount = () => {
    retryCount.value = 0
  }

  // 防抖版本的fetchData
  const debouncedFetchData = debounce(fetchData, DEBOUNCE_DELAY)

  // 计算属性：检查是否有数据
  const hasData = computed(() => {
    if (!data.value) return false
    const { marginTradingData, fundFlowData, priceChangeData, blockTradeData } = data.value
    
    return (
      (marginTradingData.marginBalance?.length > 0) ||
      (marginTradingData.shortBalance?.length > 0) ||
      (marginTradingData.totalBalance?.length > 0) ||
      (fundFlowData.mainFundFlow?.length > 0) ||
      (fundFlowData.superLargeOrderFlow?.length > 0) ||
      (fundFlowData.largeOrderFlow?.length > 0) ||
      (fundFlowData.mediumOrderFlow?.length > 0) ||
      (fundFlowData.smallOrderFlow?.length > 0) ||
      (priceChangeData.priceChanges?.length > 0) ||
      (priceChangeData.consecutiveLimitUpDown?.length > 0) ||
      (blockTradeData.blockTrades?.length > 0) ||
      (blockTradeData.blockTradeStats?.length > 0)
    )
  })

  // 计算属性：检查各模块是否有数据
  const hasMarginTradingData = computed(() => {
    if (!data.value?.marginTradingData) return false
    const marginTradingData = data.value.marginTradingData
    return (
      marginTradingData.marginBalance?.length > 0 ||
      marginTradingData.shortBalance?.length > 0 ||
      marginTradingData.totalBalance?.length > 0 ||
      marginTradingData.records?.length > 0
    )
  })

  const hasFundFlowData = computed(() => {
    if (!data.value?.fundFlowData) return false
    const fundFlowData = data.value.fundFlowData
    return (
      fundFlowData.mainFundFlow?.length > 0 ||
      fundFlowData.superLargeOrderFlow?.length > 0 ||
      fundFlowData.largeOrderFlow?.length > 0 ||
      fundFlowData.mediumOrderFlow?.length > 0 ||
      fundFlowData.smallOrderFlow?.length > 0 ||
      fundFlowData.records?.length > 0
    )
  })

  const hasPriceChangeData = computed(() => {
    if (!data.value?.priceChangeData) return false
    const priceChangeData = data.value.priceChangeData
    return (
      priceChangeData.priceChanges?.length > 0 ||
      priceChangeData.buyRankings?.length > 0 ||
      priceChangeData.sellRankings?.length > 0 ||
      priceChangeData.consecutiveLimitUpDown?.length > 0
    )
  })

  const hasBlockTradeData = computed(() => {
    if (!data.value?.blockTradeData) return false
    const blockTradeData = data.value.blockTradeData
    return (
      blockTradeData.blockTrades?.length > 0 ||
      blockTradeData.blockTradeStats?.length > 0
    )
  })

  return {
    loading,
    error,
    data,
    retryCount,
    maxRetries,
    fetchData: debouncedFetchData,
    retry,
    forceRefresh,
    resetRetryCount,
    hasData,
    hasMarginTradingData,
    hasFundFlowData,
    hasPriceChangeData,
    hasBlockTradeData
  }
}

// 清理过期缓存的函数
export function clearExpiredCache() {
  const now = Date.now()
  for (const [key, value] of cache.entries()) {
    if (now - value.timestamp > CACHE_DURATION) {
      cache.delete(key)
    }
  }
}
