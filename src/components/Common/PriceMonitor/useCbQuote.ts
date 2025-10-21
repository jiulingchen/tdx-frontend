import { ref } from 'vue'
import { CbApiService } from '@/modules/cb/cbApiService'
import type { ConvertibleBondQuote } from '@/modules/cb/types/cbTypes'

export interface CbQuoteOptions {
  autoRefreshInterval?: number
  maxRetries?: number // 添加最大重试次数选项
}

export function useCbQuote(symbol: string, market: 'SH' | 'SZ', options: CbQuoteOptions = {}) {
  const {
    autoRefreshInterval = 15000, // 增加到15秒，避免过于频繁的请求
    maxRetries = 3 // 默认重试3次
  } = options

  // 响应式状态
  const loading = ref(false)
  const error = ref<string | null>(null)
  const quote = ref<ConvertibleBondQuote | null>(null)

  // 获取可转债报价数据（带重试机制）
  const fetchQuote = async (retryCount = 0) => {
    console.log(`[useCbQuote] 开始获取可转债数据 (${symbol}, ${market}), 重试次数: ${retryCount}`);
    
    if (loading.value) {
      console.log(`[useCbQuote] 请求正在进行中，跳过 (${symbol})`);
      return;
    }
    
    loading.value = true
    error.value = null

    try {
      console.log(`[useCbQuote] 调用API: /api/cb/quote, 参数:`, { symbol, market });
      const response = await CbApiService.quote.getQuote({
        symbol,
        market
      })
      
      console.log(`[useCbQuote] API响应:`, response);
      
      if (response.success && response.data) {
        quote.value = response.data
        console.log(`[useCbQuote] 成功获取数据:`, response.data);
      } else {
        throw new Error(response.message || '获取数据失败')
      }
    } catch (err: any) {
      console.error(`[useCbQuote] 获取可转债数据失败 (${symbol}):`, err);
      
      // 如果还有重试机会，延迟后重试
      if (retryCount < maxRetries) {
        // 指数退避策略：等待 1秒 * 2^retryCount
        const delay = Math.pow(2, retryCount) * 1000
        console.log(`[useCbQuote] 将在 ${delay}ms 后重试 (${retryCount + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay))
        return fetchQuote(retryCount + 1)
      }
      
      // 超过最大重试次数，显示错误信息
      error.value = err?.message || '获取数据失败'
      console.error(`[useCbQuote] 获取可转债数据失败 (${symbol}):`, err)
    } finally {
      loading.value = false
    }
  }

  return {
    // 响应式状态
    loading: loading,
    error: error,
    quote: quote,
    
    // 方法
    fetchQuote
  }
}