import { ref, computed } from 'vue'
import { MarketApiService } from './marketApiService'
import type { ResearchReportsData } from './researchReportsParser'
import { parseResearchReports } from './researchReportsParser'
import { performanceMonitor, measurePerformance } from '../../utils/performanceUtils'
import { isCanceledError } from '@/utils/errorHandling'

// Props接口定义
interface ResearchReportsProps {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}

// 全局缓存 - 增强版
const cache = new Map<string, { 
  data: ResearchReportsData; 
  timestamp: number;
  loading: boolean;
  promise?: Promise<ResearchReportsData>;
}>()

const CACHE_DURATION = 5 * 60 * 1000 // 5分钟缓存
const DEBOUNCE_DELAY = 300 // 300ms防抖延迟

// 防抖函数
function debounce<T extends (...args: any[]) => any>(func: T, delay: number): T {
  let timeoutId: number
  return ((...args: any[]) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func.apply(null, args), delay)
  }) as T
}

/**
 * 研究报告数据管理 - 高性能优化版
 */
export function useResearchReports(props: ResearchReportsProps) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<ResearchReportsData | null>(null)

  /**
   * 获取研究报告数据 - 高性能优化版
   */
  const fetchData = measurePerformance(async (): Promise<void> => {
    if (!props.symbol || !props.market) {
      return
    }

    const cacheKey = `${props.symbol}-${props.market}`
    const cached = cache.get(cacheKey)
    
    // 检查缓存是否有效
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      performanceMonitor.recordCacheHit()
      data.value = cached.data
      return
    }

    // 如果正在加载中，等待现有请求完成
    if (cached?.loading && cached.promise) {
      try {
        const result = await cached.promise
        data.value = result
        return
      } catch (err) {
        // 如果现有请求失败，继续执行新的请求
      }
    }

    performanceMonitor.recordCacheMiss()
    loading.value = true
    error.value = null

    // 创建新的请求Promise
    const requestPromise = (async () => {
      try {
        // 调用真实的API接口
        const result = await MarketApiService.researchReports.getResearchReports({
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
          // 检查是否是content为空或不存在的情况
          if (result.items && Array.isArray(result.items) && result.items.length > 0) {
            const firstItem = result.items[0]
            if (firstItem.content === '' || firstItem.content === undefined || firstItem.content === null) {
              // 返回空数据状态，不抛出错误
              return {
                ratingData: {
                  comprehensiveRating: [],
                  researchReports: [],
                  earningsForecast: [],
                  profitForecast: [],
                  ratingExplanation: ''
                },
                summaryData: {
                  summaries: []
                },
                activityData: {
                  activities: []
                }
              } as ResearchReportsData
            }
          }
          
          throw new Error(`API响应中没有找到content数据。响应结构: ${JSON.stringify(result, null, 2)}`)
        }

        // 解析数据
        const parsedData = parseResearchReports(content)
        if (!parsedData) {
          throw new Error('数据解析失败')
        }

        // 更新缓存
        cache.set(cacheKey, { 
          data: parsedData, 
          timestamp: Date.now(),
          loading: false,
          promise: undefined
        })

        return parsedData

      } catch (err) {
        // 清除失败的缓存
        cache.delete(cacheKey)
        throw err
      }
    })()

    // 更新缓存状态
    cache.set(cacheKey, {
      data: {} as ResearchReportsData,
      timestamp: 0,
      loading: true,
      promise: requestPromise
    })

    try {
      const result = await requestPromise
      data.value = result
    } catch (err: any) {
      // 忽略请求取消错误（这是正常的去重机制）
      if (isCanceledError(err)) {
        return
      }
      
      console.error('获取研究报告数据失败:', err)
      error.value = err instanceof Error ? err.message : '获取数据失败'
    } finally {
      loading.value = false
    }
  }, 'fetchData')

  // 防抖版本的fetchData
  const debouncedFetchData = debounce(fetchData, DEBOUNCE_DELAY)

  // 计算属性：检查是否有数据
  const hasData = computed(() => {
    if (!data.value) return false
    const { ratingData, summaryData, activityData } = data.value
    
    return (
      (ratingData.comprehensiveRating?.length > 0) ||
      (ratingData.researchReports?.length > 0) ||
      (ratingData.earningsForecast?.length > 0) ||
      (ratingData.profitForecast?.length > 0) ||
      (summaryData.summaries?.length > 0) ||
      (activityData.activities?.length > 0)
    )
  })

  // 计算属性：检查各模块是否有数据
  const hasRatingData = computed(() => {
    if (!data.value?.ratingData) return false
    const ratingData = data.value.ratingData
    return (
      ratingData.comprehensiveRating?.length > 0 ||
      ratingData.researchReports?.length > 0 ||
      ratingData.earningsForecast?.length > 0 ||
      ratingData.profitForecast?.length > 0
    )
  })

  const hasSummaryData = computed(() => {
    return (data.value?.summaryData?.summaries?.length ?? 0) > 0
  })

  const hasActivityData = computed(() => {
    return (data.value?.activityData?.activities?.length ?? 0) > 0
  })

  return {
    loading,
    error,
    data,
    fetchData: debouncedFetchData,
    hasData,
    hasRatingData,
    hasSummaryData,
    hasActivityData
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


// 清理所有缓存的函数
export function clearAllCache() {
  cache.clear()
}

// 定期清理过期缓存（每10分钟执行一次）
setInterval(clearExpiredCache, 10 * 60 * 1000)