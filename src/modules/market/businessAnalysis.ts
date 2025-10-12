import { ref, computed, watch } from 'vue'
import { MarketApiService } from './marketApiService'
import { parseBusinessAnalysisAsync } from './parsers/businessAnalysisParser.js'
import { isCanceledError } from '../../utils/errorHandling.js'
import { performanceMonitor } from './utils/performanceMonitor.js'
import { businessAnalysisPerformanceMonitor } from './utils/businessAnalysisPerformance.js'
import { businessAnalysisCache } from './utils/smartCacheManager.js'
// import { testBusinessAnalysisApi } from './utils/apiAvailabilityTest.js' // 暂时不使用
import type { BusinessAnalysisData, BusinessAnalysisProps } from './types/businessAnalysisTypes.js'

// 使用智能缓存管理器
const dataCache = businessAnalysisCache

// 生成缓存键
function generateCacheKey(symbol: string, market: string): string {
  return `${symbol}_${market}`
}

// 请求去重管理
const pendingRequests = new Map<string, Promise<BusinessAnalysisData>>()

// 预加载热门股票数据
const popularStocks = ['000001', '000002', '600000', '600036', '000858'] // 示例热门股票

// 根据股票代码判断市场
const getMarketBySymbol = (symbol: string): 'SH' | 'SZ' => {
  // 上海证券交易所：6开头的股票
  if (symbol.startsWith('6')) {
    return 'SH'
  }
  // 深圳证券交易所：0、2、3开头的股票
  if (symbol.startsWith('0') || symbol.startsWith('2') || symbol.startsWith('3')) {
    return 'SZ'
  }
  // 默认返回深圳
  return 'SZ'
}

// API可用性检测
let apiAvailable: boolean | null = null
const checkApiAvailability = async (): Promise<boolean> => {
  if (apiAvailable !== null) {
    return apiAvailable
  }
  
  try {
    // 使用一个深圳股票来测试API可用性
    await MarketApiService.businessAnalysis.getBusinessAnalysis({
      symbol: '000001',
      market: 'SZ',
      limit: 1
    })
    apiAvailable = true
    return true
  } catch (error) {
    apiAvailable = false
    return false
  }
}

/**
 * 经营分析数据管理
 */
export function useBusinessAnalysis(props: BusinessAnalysisProps) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<BusinessAnalysisData | null>(null)
  const lastFetchTime = ref<number>(0)
  const isInitialized = ref(false)

  /**
   * 获取经营分析数据（带缓存优化）
   */
  const fetchData = async (forceRefresh = false) => {
    if (!props.symbol || !props.market) {
      return
    }

    const cacheKey = generateCacheKey(props.symbol, props.market)
    
    // 性能监控
    performanceMonitor.start(`fetchBusinessAnalysis_${cacheKey}`)
    businessAnalysisPerformanceMonitor.startDataFetch()
    businessAnalysisPerformanceMonitor.recordRequest()
    
    // 检查缓存
    if (!forceRefresh && dataCache.has(cacheKey)) {
      const cached = dataCache.get(cacheKey)
      if (cached) {
        data.value = cached
        loading.value = false
        error.value = null
        businessAnalysisPerformanceMonitor.recordCacheHit()
        businessAnalysisPerformanceMonitor.endDataFetch()
        performanceMonitor.end(`fetchBusinessAnalysis_${cacheKey}`)
        return
      }
    }

    // 防止重复请求 - 使用请求去重机制
    const now = Date.now()
    if (loading.value || (!forceRefresh && now - lastFetchTime.value < 1000)) {
      return
    }

    // 检查是否有正在进行的相同请求
    if (pendingRequests.has(cacheKey)) {
      try {
        const result: BusinessAnalysisData = await pendingRequests.get(cacheKey)!
        data.value = result
        loading.value = false
        error.value = null
        businessAnalysisPerformanceMonitor.recordCacheHit()
        businessAnalysisPerformanceMonitor.endDataFetch()
        performanceMonitor.end(`fetchBusinessAnalysis_${cacheKey}`)
        return
      } catch (err) {
        // 如果请求失败，继续执行新的请求
      }
    }

    loading.value = true
    error.value = null
    lastFetchTime.value = now

    // 智能缓存管理器会自动清理过期缓存

    // 创建请求Promise并加入去重管理
    const requestPromise = (async () => {
      const result = await MarketApiService.businessAnalysis.getBusinessAnalysis({
        symbol: props.symbol,
        market: props.market,
        limit: props.limit || 1
      })
      
      // 异步解析数据，避免阻塞主线程
      businessAnalysisPerformanceMonitor.startParse()
      let parsedData: BusinessAnalysisData
      
      if (result.items && result.items.length > 0) {
        const item = result.items[0] as any
        if (item.content) {
          parsedData = await parseBusinessAnalysisAsync(item.content)
        } else {
          parsedData = {
            mainBusiness: null,
            businessComposition: null,
            businessInvestment: null,
            relatedCompanies: null
          }
        }
      } else {
        parsedData = {
          mainBusiness: null,
          businessComposition: null,
          businessInvestment: null,
          relatedCompanies: null
        }
      }
      
      businessAnalysisPerformanceMonitor.endParse()
      return parsedData
    })()
    
    pendingRequests.set(cacheKey, requestPromise)

    try {
      const parsedData: BusinessAnalysisData = await requestPromise

      // 更新数据和缓存
      data.value = parsedData
      dataCache.set(cacheKey, parsedData, 1) // 使用智能缓存管理器
      
    } catch (err: any) {
      // 忽略请求取消错误（这是正常的去重机制）
      if (isCanceledError(err)) {
        return
      }
      
      error.value = err instanceof Error ? err.message : '获取数据失败'
      
      // 如果API调用失败，使用默认数据
      const fallbackData = {
        mainBusiness: {
          businessScope: '经营范围：API调用失败，显示默认数据'
        },
        businessComposition: null,
        businessInvestment: null,
        relatedCompanies: null
      }
      
      data.value = fallbackData
      dataCache.set(cacheKey, { 
        data: fallbackData, 
        timestamp: now,
        accessCount: 1,
        lastAccess: now
      })
    } finally {
      // 清理pending请求
      pendingRequests.delete(cacheKey)
      loading.value = false
      isInitialized.value = true
      businessAnalysisPerformanceMonitor.endDataFetch()
      performanceMonitor.end(`fetchBusinessAnalysis_${cacheKey}`)
    }
  }

  // 计算属性：检查是否有数据
  const hasData = computed(() => {
    return data.value && (
      data.value.mainBusiness ||
      data.value.businessComposition ||
      data.value.businessInvestment ||
      data.value.relatedCompanies
    )
  })

  // 计算属性：主营业务数据
  const mainBusinessData = computed(() => {
    return data.value?.mainBusiness || null
  })

  // 计算属性：主营构成分析数据
  const businessCompositionData = computed(() => {
    return data.value?.businessComposition || null
  })

  // 计算属性：经营投资数据
  const businessInvestmentData = computed(() => {
    return data.value?.businessInvestment || null
  })

  // 计算属性：关联企业经营状况数据
  const relatedCompaniesData = computed(() => {
    return data.value?.relatedCompanies || null
  })

  // 监听props变化，自动刷新数据
  watch(() => [props.symbol, props.market], ([newSymbol, newMarket], [oldSymbol, oldMarket]) => {
    if (newSymbol !== oldSymbol || newMarket !== oldMarket) {
      if (newSymbol && newMarket) {
        fetchData()
      } else {
        data.value = null
        error.value = null
        loading.value = false
      }
    }
  }, { immediate: false })

  /**
   * 强制刷新数据
   */
  const refreshData = () => {
    fetchData(true)
  }

  /**
   * 预加载热门股票数据
   */
  const preloadPopularStocks = async () => {
    // 检查API是否可用
    const isApiAvailable = await checkApiAvailability()
    if (!isApiAvailable) {
      return
    }
    
    const preloadPromises = popularStocks.map(async (symbol) => {
      const market = getMarketBySymbol(symbol) // 根据股票代码判断正确的市场
      const key = generateCacheKey(symbol, market)
      if (!dataCache.has(key) && !pendingRequests.has(key)) {
        try {
          const result = await MarketApiService.businessAnalysis.getBusinessAnalysis({
            symbol,
            market,
            limit: 1
          })
          
          let parsedData: BusinessAnalysisData
          if (result.items && result.items.length > 0) {
            const item = result.items[0] as any
            if (item.content) {
              parsedData = await parseBusinessAnalysisAsync(item.content)
            } else {
              parsedData = {
                mainBusiness: null,
                businessComposition: null,
                businessInvestment: null,
                relatedCompanies: null
              }
            }
          } else {
            parsedData = {
              mainBusiness: null,
              businessComposition: null,
              businessInvestment: null,
              relatedCompanies: null
            }
          }
          
          dataCache.set(key, parsedData, 0) // 预加载数据优先级较低
        } catch (error) {
          // 预加载失败不影响主功能，静默处理
          // 更新API可用性状态
          apiAvailable = false
        }
      }
    })
    
    // 并行预加载，不等待完成，避免阻塞主线程
    Promise.allSettled(preloadPromises).catch(() => {
      // 预加载完全失败也不影响主功能
    })
  }

  return {
    loading,
    error,
    data,
    hasData,
    mainBusinessData,
    businessCompositionData,
    businessInvestmentData,
    relatedCompaniesData,
    isInitialized,
    fetchData,
    refreshData,
    preloadPopularStocks
  }
}
