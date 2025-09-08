// 实时报价状态管理
import { defineStore } from 'pinia'
import { marketApi, type Quote, type StockItem } from '../api/market'
import { marketCache } from '../utils/cache'
import { Poller } from '../utils/realtime'
import { requestWithRetry } from '../api/http'

export interface QuoteState {
  // 实时行情数据
  quotes: Record<string, Quote>
  // 股票列表
  stockList: StockItem[]
  // 加载状态
  loading: {
    quote: boolean
  }
  // 错误信息
  errors: {
    quote: string | null
  }
}

let quotePoller: Poller | null = null

export const useQuoteStore = defineStore('quote', {
  state: (): QuoteState => ({
    quotes: {},
    stockList: [],
    loading: {
      quote: false
    },
    errors: {
      quote: null
    }
  }),

  getters: {
    // 获取指定股票的实时报价
    getQuote: (state) => (symbol: string): Quote | null => {
      return state.quotes[symbol] || null
    }
  },

  actions: {
    /**
     * 获取单只标的实时报价
     * 根据开发计划：/api/market/quote - 获取单只标的实时报价
     */
    async fetchQuote(symbol: string, market: 'SH' | 'SZ' = 'SZ') {
      this.loading.quote = true
      this.errors.quote = null

      try {
        const quote = await marketApi.getQuote(symbol, market)
        this.quotes[symbol] = quote

        // 清除错误
        this.errors.quote = null
        return quote
      } catch (error: any) {
        // 检查是否是取消错误，如果是则直接重新抛出，不设置错误状态
        if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
          console.log('Quote request canceled:', symbol)
          throw error
        }
        
        const errorMessage = error?.message || '获取实时报价失败'
        this.errors.quote = errorMessage
        console.error('Failed to fetch quote:', error)
        throw error
      } finally {
        this.loading.quote = false
      }
    },

    /**
     * 获取股票列表
     * API: /api/market/list
     * 功能: 股票代码、名称、市场分类
     * 参数: market, limit (可选)
     * 返回: 股票列表
     */
    async fetchStockList(market?: 'SH' | 'SZ', limit?: number): Promise<{ market: string; count: number; items: StockItem[] }> {
      try {
        const result = await marketApi.getStockList(market, limit)
        // 更新store中的stockList
        this.stockList = result.items || []
        return result
      } catch (error: any) {
        const errorMessage = error?.message || '获取股票列表失败'
        this.errors.quote = errorMessage
        console.error('Failed to fetch stock list:', error)
        throw error
      }
    },

    // 轮询相关方法
    startPollingQuote(symbol: string, market: 'SH' | 'SZ' = 'SZ', intervalMs = 5000) {
      if (quotePoller) quotePoller.dispose()
      quotePoller = new Poller(
        async () => {
          try {
            await this.fetchQuote(symbol, market)
            // 成功获取数据，清除错误状态
            this.errors.quote = null
          } catch (error: any) {
            // 检查是否是取消错误，如果是则不设置错误状态
            if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
              console.log('Quote polling request canceled:', symbol)
              return
            }
            
            console.error('Quote polling error:', error)
            // 设置错误信息，但不中断轮询
            this.errors.quote = error?.message || '轮询获取报价失败'
            // 对于超时错误，增加重试间隔
            if (error?.message?.includes('timeout')) {
              console.warn(`Quote polling timeout for ${symbol}, will retry with longer interval`)
            }
          }
        },
        {
          intervalMs,
          jitterMs: 500,
          runOnStart: true,
          maxRetries: 3,
          retryDelay: 2000
        }
      )
      quotePoller.start()
    },

    stopPollingQuote() {
      quotePoller?.dispose()
      quotePoller = null
    },

    // 缓存管理
    invalidateSymbol(symbol: string) {
      delete this.quotes[symbol]

      // 清除缓存
      marketCache.delete({ t: 'quote', symbol })
    },

    clearAll() {
      this.quotes = {}
      this.stockList = []
      this.errors = {
        quote: null
      }

      // 清除缓存
      marketCache.clear()
    },

    // 错误管理
    clearError() {
      this.errors.quote = null
    }
  }
})