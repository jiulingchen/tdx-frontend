/**
 * 可转债数据组合式函数
 * 提供可转债数据的获取、缓存、状态管理等功能
 */
import { ref, watch, onMounted } from 'vue'
import { CbApiService } from '../cbApiService'
import { parseCbData, parseCbBasicInfo, parseCbQuote, validateAndCleanCbData } from '../parsers/cbDataParser'
import type {
  CbQueryParams,
  ConvertibleBondData,
  ConvertibleBondBasicInfo,
  ConvertibleBondQuote,
  CbHistoricalData,
  CbPaginationParams,
  CbPaginationResponse,
  ConvertibleBondListItem
} from '../types/cbTypes'

// 缓存管理
const cache = new Map<string, { 
  data: any, 
  timestamp: number, 
  loading?: boolean,
  promise?: Promise<any>
}>()

const CACHE_DURATION = 5 * 60 * 1000 // 5分钟缓存
const MAX_CACHE_SIZE = 50

// 清理缓存
function cleanupCache() {
  if (cache.size > MAX_CACHE_SIZE) {
    const entries = Array.from(cache.entries())
    entries.sort((a, b) => a[1].timestamp - b[1].timestamp)
    const toDelete = entries.slice(0, entries.length - MAX_CACHE_SIZE)
    toDelete.forEach(([key]) => cache.delete(key))
  }
}

// 生成缓存键
function getCacheKey(params: CbQueryParams, type: string): string {
  return `${type}:${params.symbol}:${params.market}:${params.limit || 1}`
}

/**
 * 可转债基础数据组合式函数
 */
export function useCbBasicData(props: CbQueryParams) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<ConvertibleBondBasicInfo | null>(null)

  const fetchData = async (forceRefresh = false) => {
    if (!props.symbol || !props.market) return

    const cacheKey = getCacheKey(props, 'basic')
    const cached = cache.get(cacheKey)
    
    // 检查缓存
    if (!forceRefresh && cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      data.value = cached.data
      return
    }

    // 检查是否正在加载
    if (cached?.loading && cached.promise) {
      try {
        data.value = await cached.promise
        return
      } catch (err) {
        // 继续执行新的请求
      }
    }

    loading.value = true
    error.value = null

    try {
      const requestPromise = CbApiService.basicInfo.getBasicInfo(props)
      cache.set(cacheKey, { data: null, timestamp: Date.now(), loading: true, promise: requestPromise })
      
      const response = await requestPromise
      
      if (response.success && response.data) {
        const parsedData = parseCbBasicInfo(validateAndCleanCbData(response.data))
        data.value = parsedData
        cache.set(cacheKey, { data: parsedData, timestamp: Date.now() })
      } else {
        error.value = response.message || '获取可转债基础信息失败'
      }
    } catch (err: any) {
      error.value = err.message || '获取可转债基础信息异常'
    } finally {
      loading.value = false
      const cached = cache.get(cacheKey)
      if (cached) {
        cached.loading = false
        delete cached.promise
      }
    }
  }

  // 监听参数变化
  watch([() => props.symbol, () => props.market], () => {
    fetchData()
  }, { immediate: true })

  return {
    loading,
    error,
    data,
    fetchData,
    refresh: () => fetchData(true)
  }
}

/**
 * 可转债行情数据组合式函数
 */
export function useCbQuoteData(props: CbQueryParams) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<ConvertibleBondQuote | null>(null)

  const fetchData = async (forceRefresh = false) => {
    if (!props.symbol || !props.market) return

    const cacheKey = getCacheKey(props, 'quote')
    const cached = cache.get(cacheKey)
    
    // 检查缓存
    if (!forceRefresh && cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      data.value = cached.data
      return
    }

    loading.value = true
    error.value = null

    try {
      const response = await CbApiService.quote.getQuote(props)
      
      if (response.success && response.data) {
        const parsedData = parseCbQuote(validateAndCleanCbData(response.data))
        data.value = parsedData
        cache.set(cacheKey, { data: parsedData, timestamp: Date.now() })
      } else {
        error.value = response.message || '获取可转债行情失败'
      }
    } catch (err: any) {
      error.value = err.message || '获取可转债行情异常'
    } finally {
      loading.value = false
    }
  }

  // 监听参数变化
  watch([() => props.symbol, () => props.market], () => {
    fetchData()
  }, { immediate: true })

  return {
    loading,
    error,
    data,
    fetchData,
    refresh: () => fetchData(true)
  }
}

/**
 * 可转债完整数据组合式函数
 */
export function useCbData(props: CbQueryParams) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<ConvertibleBondData | null>(null)

  const fetchData = async (forceRefresh = false) => {
    if (!props.symbol || !props.market) return

    const cacheKey = getCacheKey(props, 'data')
    const cached = cache.get(cacheKey)
    
    // 检查缓存
    if (!forceRefresh && cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      data.value = cached.data
      return
    }

    loading.value = true
    error.value = null

    try {
      const response = await CbApiService.data.getCbData(props)
      
      if (response.success && response.data) {
        const parsedData = parseCbData(validateAndCleanCbData(response.data))
        data.value = parsedData
        cache.set(cacheKey, { data: parsedData, timestamp: Date.now() })
      } else {
        error.value = response.message || '获取可转债数据失败'
      }
    } catch (err: any) {
      error.value = err.message || '获取可转债数据异常'
    } finally {
      loading.value = false
    }
  }

  // 监听参数变化
  watch([() => props.symbol, () => props.market], () => {
    fetchData()
  }, { immediate: true })

  return {
    loading,
    error,
    data,
    fetchData,
    refresh: () => fetchData(true)
  }
}

/**
 * 可转债历史数据组合式函数
 */
export function useCbHistoricalData(props: CbQueryParams & { startDate?: string; endDate?: string }) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<CbHistoricalData[]>([])

  const fetchData = async (forceRefresh = false) => {
    if (!props.symbol || !props.market) return

    const cacheKey = getCacheKey(props, `historical:${props.startDate}:${props.endDate}`)
    const cached = cache.get(cacheKey)
    
    // 检查缓存
    if (!forceRefresh && cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      data.value = cached.data
      return
    }

    loading.value = true
    error.value = null

    try {
      const response = await CbApiService.data.getCbBars(props.symbol, props.market, 'day', 200)
      
      if (response.success && response.data) {
        // 将Bar[]转换为CbHistoricalData[]
        const historicalData: CbHistoricalData[] = response.data.map((bar: any) => ({
          symbol: props.symbol || '',
          date: bar.date || bar.timestamp || '',
          open: bar.open || 0,
          high: bar.high || 0,
          low: bar.low || 0,
          close: bar.close || 0,
          volume: bar.volume || 0,
          turnover: bar.turnover || bar.amount || 0,
          conversionPremium: bar.conversionPremium || 0,
          bondYield: bar.bondYield || 0
        }))
        data.value = historicalData
        cache.set(cacheKey, { data: historicalData, timestamp: Date.now() })
      } else {
        error.value = response.message || '获取可转债历史数据失败'
      }
    } catch (err: any) {
      error.value = err.message || '获取可转债历史数据异常'
    } finally {
      loading.value = false
    }
  }

  // 监听参数变化
  watch([() => props.symbol, () => props.market, () => props.startDate, () => props.endDate], () => {
    fetchData()
  }, { immediate: true })

  return {
    loading,
    error,
    data,
    fetchData,
    refresh: () => fetchData(true)
  }
}

/**
 * 可转债列表数据组合式函数
 */
export function useCbListData(params: CbPaginationParams) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<CbPaginationResponse | null>(null)

  const fetchData = async (forceRefresh = false) => {
    const cacheKey = `list:${JSON.stringify(params)}`
    const cached = cache.get(cacheKey)
    
    // 检查缓存
    if (!forceRefresh && cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      data.value = cached.data
      return
    }

    loading.value = true
    error.value = null

    try {
      const response = await CbApiService.list.getCbList(params)
      
      if (response.success && response.data) {
        data.value = response.data
        cache.set(cacheKey, { data: response.data, timestamp: Date.now() })
      } else {
        error.value = response.message || '获取可转债列表失败'
      }
    } catch (err: any) {
      error.value = err.message || '获取可转债列表异常'
    } finally {
      loading.value = false
    }
  }

  // 监听参数变化
  watch(() => params, () => {
    fetchData()
  }, { immediate: true, deep: true })

  return {
    loading,
    error,
    data,
    fetchData,
    refresh: () => fetchData(true)
  }
}

/**
 * 可转债搜索组合式函数
 */
export function useCbSearch() {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const results = ref<ConvertibleBondListItem[]>([])

  const search = async (keyword: string, limit = 20) => {
    if (!keyword.trim()) {
      results.value = []
      return
    }

    loading.value = true
    error.value = null

    try {
      const response = await CbApiService.list.searchCb({ keyword, limit })
      
      if (response.success && response.data) {
        results.value = response.data
      } else {
        error.value = response.message || '搜索可转债失败'
        results.value = []
      }
    } catch (err: any) {
      error.value = err.message || '搜索可转债异常'
      results.value = []
    } finally {
      loading.value = false
    }
  }

  const clearResults = () => {
    results.value = []
    error.value = null
  }

  return {
    loading,
    error,
    results,
    search,
    clearResults
  }
}

/**
 * 可转债市场概览组合式函数
 */
export function useCbMarketOverview() {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<any>(null)

  const fetchData = async (forceRefresh = false) => {
    const cacheKey = 'market-overview'
    const cached = cache.get(cacheKey)
    
    // 检查缓存
    if (!forceRefresh && cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      data.value = cached.data
      return
    }

    loading.value = true
    error.value = null

    try {
      const response = await CbApiService.market.getMarketOverview()
      
      if (response) {
        data.value = response
        cache.set(cacheKey, { data: response, timestamp: Date.now() })
      } else {
        error.value = '获取市场概览失败'
      }
    } catch (err: any) {
      error.value = err.message || '获取市场概览异常'
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    fetchData()
  })

  return {
    loading,
    error,
    data,
    fetchData,
    refresh: () => fetchData(true)
  }
}

// 定期清理缓存
setInterval(cleanupCache, 10 * 60 * 1000) // 每10分钟清理一次

