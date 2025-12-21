import { ref } from 'vue'
import { serviceRegistry, SERVICE_KEYS, type ICbApiService } from '@/core'
import type { ConvertibleBondQuote } from '@/modules/cb/types/cbTypes'
import { parseCbQuote } from '@/modules/cb/parsers/cbDataParser'

export interface CbQuoteOptions {
  autoRefreshInterval?: number
  maxRetries?: number // 添加最大重试次数选项
  autoStart?: boolean // 是否自动开始获取数据和刷新（默认 true）
}

export function useCbQuote(symbol: string, market: 'SH' | 'SZ', options: CbQuoteOptions = {}) {
  const {
    autoRefreshInterval = 30000, // 增加到30秒，避免过于频繁的请求
    maxRetries = 3, // 默认重试3次
    autoStart = true // 默认自动开始
  } = options

  // 响应式状态
  const loading = ref(false)
  const error = ref<string | null>(null)
  const quote = ref<ConvertibleBondQuote | null>(null)
  
  // 自动刷新定时器
  let refreshTimer: ReturnType<typeof setInterval> | null = null

  // 获取可转债报价数据（带重试机制）
  const fetchQuote = async (retryCount = 0) => {
    if (loading.value) {
      // 请求正在进行中，跳过
      return;
    }
    
    loading.value = true
    error.value = null

    try {
      // 通过依赖注入获取CB API服务，避免直接依赖
      let cbApiService = serviceRegistry.get<ICbApiService>(SERVICE_KEYS.CB_API)
      if (!cbApiService) {
        console.warn('[useCbQuote] CB API服务未注册，等待100ms后重试')
        // 等待一下，可能服务还在初始化
        await new Promise(resolve => setTimeout(resolve, 100))
        cbApiService = serviceRegistry.get<ICbApiService>(SERVICE_KEYS.CB_API)
        if (!cbApiService) {
          console.error('[useCbQuote] CB API服务仍未注册，可能服务初始化失败')
          throw new Error('CB API服务未注册')
        }
      }
      // 调用API: /api/cb/quote
      const response = await cbApiService.quote.getQuote({
        symbol,
        market
      })
      
      // API响应处理
      if (response && typeof response === 'object') {
        let rawData: any = null
        
        // 情况1: 标准的CbApiResponse格式 (有success和data属性)
        if ('success' in response) {
          if (response.success && response.data) {
            rawData = response.data
          } else {
            // 如果是超时错误，静默处理（价格监控主要依赖 SSE，HTTP 只是兜底）
            const errorMsg = response.message || '获取数据失败'
            if (errorMsg.includes('超时') || errorMsg.includes('timeout')) {
              // 超时错误静默处理，不抛出异常，让组件继续使用 SSE 数据
              return
            }
            throw new Error(errorMsg)
          }
        }
        // 情况2: 直接返回数据格式 (没有success字段，但有symbol等数据字段)
        else if ('symbol' in response) {
          rawData = response
        }
        // 情况3: 其他格式，尝试直接使用
        else {
          rawData = response
        }
        
        // 使用解析器解析数据，确保数据格式正确
        if (rawData) {
          try {
            // 使用解析器转换数据格式（处理字段名不匹配的问题）
            // 解析器会处理多种字段名格式（last_price, lastPrice, last 等）
            const parsedQuote = parseCbQuote(rawData)
            
            // 验证解析后的数据是否有效
            if (parsedQuote && parsedQuote.symbol) {
              quote.value = parsedQuote
              // 清除错误状态
              error.value = null
            } else {
              console.warn('[useCbQuote] Parsed CB quote data is invalid:', parsedQuote)
              throw new Error('解析后的数据无效')
            }
          } catch (parseError) {
            console.error('Failed to parse CB quote data:', parseError, 'Raw data:', rawData)
            // 如果解析失败，尝试直接使用原始数据（作为降级方案）
            if (rawData.symbol || rawData.lastPrice || rawData.last_price || rawData.last) {
              quote.value = rawData as ConvertibleBondQuote
              console.warn('Using raw data as fallback:', rawData)
            } else {
              throw new Error('无法解析数据：数据格式不正确')
            }
          }
        } else {
          throw new Error('无效的响应格式：数据为空')
        }
      } else {
        throw new Error('无效的响应格式')
      }
    } catch (err: any) {
      // 获取可转债数据失败
      const errorMsg = err?.message || '获取数据失败'
      
      // 如果是超时错误，静默处理（价格监控主要依赖 SSE，HTTP 只是兜底）
      if (errorMsg.includes('超时') || errorMsg.includes('timeout') || err?.code === 'ECONNABORTED') {
        // 超时错误不记录到 error.value，让组件继续使用 SSE 数据
        loading.value = false
        return
      }
      
      // 如果还有重试机会，延迟后重试
      if (retryCount < maxRetries) {
        // 指数退避策略：等待 1秒 * 2^retryCount
        const delay = Math.pow(2, retryCount) * 1000
        // 将在delay后重试
        await new Promise(resolve => setTimeout(resolve, delay))
        return fetchQuote(retryCount + 1)
      }
      
      // 超过最大重试次数，只记录非超时错误
      if (!errorMsg.includes('超时') && !errorMsg.includes('timeout')) {
        error.value = errorMsg
      }
    } finally {
      loading.value = false
    }
  }

  // 启动自动刷新
  const startAutoRefresh = () => {
    if (autoRefreshInterval > 0 && !refreshTimer) {
      refreshTimer = setInterval(() => {
        fetchQuote()
      }, autoRefreshInterval)
    }
  }

  // 停止自动刷新
  const stopAutoRefresh = () => {
    if (refreshTimer) {
      clearInterval(refreshTimer)
      refreshTimer = null
    }
  }

  // 清理函数（用于组件卸载时调用）
  const dispose = () => {
    stopAutoRefresh()
    // 清理其他资源
    refreshTimer = null
  }

  // 如果设置了自动开始，则初始化时获取数据并启动自动刷新
  if (autoStart) {
    // 延迟一点执行，确保服务已经准备好
    // 使用 nextTick 确保在下一个事件循环中执行
    Promise.resolve().then(() => {
      setTimeout(() => {
        fetchQuote().then(() => {
          startAutoRefresh()
        }).catch((err) => {
          console.error(`[useCbQuote] Initial fetch failed for ${symbol}:${market}:`, err)
        })
      }, 200) // 增加延迟到 200ms，确保服务完全初始化
    })
  }

  return {
    // 响应式状态
    loading: loading,
    error: error,
    quote: quote,
    
    // 方法
    fetchQuote,
    startAutoRefresh,
    stopAutoRefresh,
    dispose // 添加清理函数
  }
}