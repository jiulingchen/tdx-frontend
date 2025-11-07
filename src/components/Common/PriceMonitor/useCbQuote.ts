import { ref, onUnmounted } from 'vue'
import { serviceRegistry, SERVICE_KEYS, type ICbApiService } from '@/core'
import type { ConvertibleBondQuote } from '@/modules/cb/types/cbTypes'

export interface CbQuoteOptions {
  autoRefreshInterval?: number
  maxRetries?: number // 添加最大重试次数选项
}

export function useCbQuote(symbol: string, market: 'SH' | 'SZ', options: CbQuoteOptions = {}) {
  const {
    autoRefreshInterval = 30000, // 增加到30秒，避免过于频繁的请求
    maxRetries = 3 // 默认重试3次
  } = options

  // 响应式状态
  const loading = ref(false)
  const error = ref<string | null>(null)
  const quote = ref<ConvertibleBondQuote | null>(null)
  
  // 自动刷新定时器
  let refreshTimer: ReturnType<typeof setInterval> | null = null

  // 获取可转债报价数据（带重试机制）
  const fetchQuote = async (retryCount = 0) => {
    // 开始获取可转债数据
    
    if (loading.value) {
      // 请求正在进行中，跳过
      return;
    }
    
    loading.value = true
    error.value = null

    try {
      // 通过依赖注入获取CB API服务，避免直接依赖
      const cbApiService = serviceRegistry.get<ICbApiService>(SERVICE_KEYS.CB_API)
      if (!cbApiService) {
        throw new Error('CB API服务未注册')
      }
      // 调用API: /api/cb/quote
      const response = await cbApiService.quote.getQuote({
        symbol,
        market
      })
      
      // API响应处理
      if (response && typeof response === 'object') {
        // 情况1: 标准的CbApiResponse格式 (有success和data属性)
        if ('success' in response) {
          if (response.success && response.data) {
            quote.value = response.data
            // 成功获取数据
          } else {
            throw new Error(response.message || '获取数据失败')
          }
        }
        // 情况2: 直接返回数据格式 (没有success字段，但有symbol等数据字段)
        else if ('symbol' in response && 'name' in response) {
          quote.value = response as ConvertibleBondQuote
          // 成功获取数据
        }
        // 情况3: 其他格式，尝试直接使用
        else {
          quote.value = response as ConvertibleBondQuote
          // 成功获取数据
        }
      } else {
        throw new Error('无效的响应格式')
      }
    } catch (err: any) {
      // 获取可转债数据失败
      
      // 如果还有重试机会，延迟后重试
      if (retryCount < maxRetries) {
        // 指数退避策略：等待 1秒 * 2^retryCount
        const delay = Math.pow(2, retryCount) * 1000
        // 将在delay后重试
        await new Promise(resolve => setTimeout(resolve, delay))
        return fetchQuote(retryCount + 1)
      }
      
      // 超过最大重试次数，显示错误信息
      error.value = err?.message || '获取数据失败'
      // 获取可转债数据失败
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

  // 初始化：获取一次数据并启动自动刷新
  fetchQuote().then(() => {
    startAutoRefresh()
  })

  // 组件卸载时清理定时器
  onUnmounted(() => {
    stopAutoRefresh()
  })

  return {
    // 响应式状态
    loading: loading,
    error: error,
    quote: quote,
    
    // 方法
    fetchQuote,
    startAutoRefresh,
    stopAutoRefresh
  }
}