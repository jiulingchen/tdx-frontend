import { ref, computed, watch } from 'vue'
import { MarketApiService } from './marketApiService'
import { parseBusinessAnalysis } from './parsers/businessAnalysisParser.js'
import { isCanceledError } from '../../utils/errorHandling.js'
import { performanceMonitor } from './utils/performanceMonitor.js'
import type { BusinessAnalysisData, BusinessAnalysisProps } from './types/businessAnalysisTypes.js'

// 数据缓存管理
const dataCache = new Map<string, { data: BusinessAnalysisData; timestamp: number }>()
const CACHE_TTL = 5 * 60 * 1000 // 5分钟缓存
const CACHE_MAX_SIZE = 50 // 最大缓存50个股票

// 清理过期缓存
function cleanExpiredCache() {
  const now = Date.now()
  for (const [key, value] of dataCache.entries()) {
    if (now - value.timestamp > CACHE_TTL) {
      dataCache.delete(key)
    }
  }
  
  // 如果缓存仍然过大，删除最旧的条目
  if (dataCache.size > CACHE_MAX_SIZE) {
    const entries = Array.from(dataCache.entries())
    entries.sort((a, b) => a[1].timestamp - b[1].timestamp)
    const toDelete = entries.slice(0, dataCache.size - CACHE_MAX_SIZE)
    toDelete.forEach(([key]) => dataCache.delete(key))
  }
}

// 生成缓存键
function generateCacheKey(symbol: string, market: string): string {
  return `${symbol}_${market}`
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
    
    // 检查缓存
    if (!forceRefresh && dataCache.has(cacheKey)) {
      const cached = dataCache.get(cacheKey)!
      const now = Date.now()
      
      // 如果缓存未过期，直接使用缓存数据
      if (now - cached.timestamp < CACHE_TTL) {
        data.value = cached.data
        loading.value = false
        error.value = null
        performanceMonitor.end(`fetchBusinessAnalysis_${cacheKey}`)
        return
      }
    }

    // 防止重复请求
    const now = Date.now()
    if (loading.value || (!forceRefresh && now - lastFetchTime.value < 1000)) {
      return
    }

    loading.value = true
    error.value = null
    lastFetchTime.value = now

    // 清理过期缓存
    cleanExpiredCache()

    try {
      const result = await MarketApiService.businessAnalysis.getBusinessAnalysis({
        symbol: props.symbol,
        market: props.market,
        limit: props.limit || 1
      })
      
      let parsedData: BusinessAnalysisData
      
      if (result.items && result.items.length > 0) {
        const item = result.items[0] as any
        if (item.content) {
          parsedData = parseBusinessAnalysis(item.content)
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

      // 更新数据和缓存
      data.value = parsedData
      dataCache.set(cacheKey, { data: parsedData, timestamp: now })
      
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
      dataCache.set(cacheKey, { data: fallbackData, timestamp: now })
    } finally {
      loading.value = false
      isInitialized.value = true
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
    refreshData
  }
}
