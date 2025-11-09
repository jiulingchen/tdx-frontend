import { defineStore } from 'pinia'
import type { Schemas } from '@/types/generated/api-types'
import { etfBatchQuotesWsApi } from './etfBatchQuotesWsApi'
import { serviceRegistry, SERVICE_KEYS, type IEtfQuoteApiService } from '@/core'

// ETF行情类型
export type EtfQuote = Schemas.Quote

export interface EtfQuoteState {
  quotes: Record<string, EtfQuote>
  loading: Record<string, boolean>
  errors: Record<string, string | null>
  wsConnected: boolean
}

export const useEtfQuoteStore = defineStore('etfQuote', {
  state: (): EtfQuoteState => ({
    quotes: {},
    loading: {},
    errors: {},
    wsConnected: false
  }),
  actions: {
    async fetchQuote(symbol: string, market: 'SH' | 'SZ') {
      const key = `${symbol}:${market}`
      this.loading[key] = true
      this.errors[key] = null
      try {
        // 优先使用ETF报价API服务获取单个ETF数据
        const etfQuoteApiService = serviceRegistry.get<IEtfQuoteApiService>(SERVICE_KEYS.ETF_QUOTE_API)
        if (etfQuoteApiService) {
          try {
            const apiData = await etfQuoteApiService.fetchEtfQuote(symbol, market)
            
            // 处理API响应数据
            let quoteData: any = null
            
            // 处理不同的响应格式
            if (apiData && typeof apiData === 'object') {
              // 如果响应有 data 字段，使用 data
              if (apiData.data && typeof apiData.data === 'object') {
                quoteData = apiData.data
              }
              // 如果响应本身就是数据对象
              else if ('symbol' in apiData || 'last' in apiData || 'lastPrice' in apiData) {
                quoteData = apiData
              }
              // 如果是数组，取第一个元素
              else if (Array.isArray(apiData) && apiData.length > 0) {
                quoteData = apiData[0]
              }
            }
            
            // 转换为 Schemas.Quote 格式
            if (quoteData) {
              const quote: Schemas.Quote = {
                symbol: quoteData.symbol || symbol,
                name: quoteData.name || '',
                market: quoteData.market || market,
                last: quoteData.last !== undefined ? quoteData.last : 
                      (quoteData.lastPrice !== undefined ? quoteData.lastPrice : 0),
                pre_close: quoteData.pre_close !== undefined ? quoteData.pre_close :
                          (quoteData.prevClose !== undefined ? quoteData.prevClose :
                          (quoteData.preClosePrice !== undefined ? quoteData.preClosePrice : 0)),
                open: quoteData.open !== undefined ? quoteData.open : 0,
                high: quoteData.high !== undefined ? quoteData.high : 0,
                low: quoteData.low !== undefined ? quoteData.low : 0,
                volume: quoteData.volume !== undefined ? quoteData.volume : 0,
                amount: quoteData.amount !== undefined ? quoteData.amount :
                       (quoteData.turnover !== undefined ? quoteData.turnover : 0),
                timestamp: quoteData.timestamp || quoteData.updateTime || new Date().toISOString()
              }
              
              this.quotes[key] = quote
              this.errors[key] = null
              return quote
            } else {
              throw new Error('API返回的数据格式不正确')
            }
          } catch (apiError: any) {
            // 如果单个API调用失败，尝试使用批量接口作为降级方案
            if (apiError?.message?.includes('canceled') || apiError?.name === 'CanceledError' || apiError?.code === 'ERR_CANCELED') {
              throw apiError
            }
            // 降级到批量接口
            try {
              const response = await etfBatchQuotesWsApi.getQuotes([symbol])
              const quotes = response.data || {}
              if (quotes[symbol]) {
                this.quotes[key] = quotes[symbol]
                this.errors[key] = null
                return quotes[symbol]
              } else {
                // 检查是否有其他格式的数据
                const quoteKeys = Object.keys(quotes)
                if (quoteKeys.length > 0) {
                  // 如果返回的数据中有其他symbol，可能是symbol格式问题
                  // 尝试使用第一个返回的数据
                  const firstQuote = quotes[quoteKeys[0]]
                  if (firstQuote) {
                    // 更新symbol以匹配请求的symbol
                    const adjustedQuote = { ...firstQuote, symbol }
                    this.quotes[key] = adjustedQuote
                    this.errors[key] = null
                    return adjustedQuote
                  }
                }
                throw new Error('无ETF行情数据')
              }
            } catch (batchError: any) {
              // 如果批量接口也失败，抛出错误
              throw new Error(batchError?.message || '无ETF行情数据')
            }
          }
        } else {
          // 如果没有注册API服务，使用批量接口作为降级方案
          try {
            const response = await etfBatchQuotesWsApi.getQuotes([symbol])
            const quotes = response.data || {}
            if (quotes[symbol]) {
              this.quotes[key] = quotes[symbol]
              this.errors[key] = null
              return quotes[symbol]
            } else {
              // 检查是否有其他格式的数据
              const quoteKeys = Object.keys(quotes)
              if (quoteKeys.length > 0) {
                // 如果返回的数据中有其他symbol，可能是symbol格式问题
                // 尝试使用第一个返回的数据
                const firstQuote = quotes[quoteKeys[0]]
                if (firstQuote) {
                  // 更新symbol以匹配请求的symbol
                  const adjustedQuote = { ...firstQuote, symbol }
                  this.quotes[key] = adjustedQuote
                  this.errors[key] = null
                  return adjustedQuote
                }
              }
              throw new Error('无ETF行情数据')
            }
          } catch (batchError: any) {
            // 如果批量接口也失败，抛出错误
            throw new Error(batchError?.message || '无ETF行情数据')
          }
        }
      } catch (error: any) {
        // 忽略请求取消错误
        if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
          this.loading[key] = false
          return
        }
        
        // 设置错误状态
        const errorMessage = error?.message || '获取ETF行情失败'
        this.errors[key] = errorMessage
        
        // 对于"无ETF行情数据"这种错误，不抛出异常，只设置错误状态
        // 这样可以让其他标的继续刷新
        if (errorMessage.includes('无ETF行情数据') || errorMessage.includes('无数据')) {
          this.loading[key] = false
          // 不抛出错误，让调用方继续处理其他标的
          return null
        }
        
        // 其他错误抛出，但错误状态已经设置
        throw error
      } finally {
        this.loading[key] = false
      }
    },
    subscribeQuotes(symbols: string[], cb: (data: Record<string, EtfQuote>) => void) {
      etfBatchQuotesWsApi.subscribeQuotes(symbols, {
        onQuotesUpdate: (quotes) => {
          Object.entries(quotes).forEach(([symbol, quote]) => {
            const market = quote.market || 'SZ'
            const key = `${symbol}:${market}`
            this.quotes[key] = quote
            this.errors[key] = null
          })
          cb(quotes)
        },
        onOpen: () => { this.wsConnected = true },
        onClose: () => { this.wsConnected = false },
        onError: (error) => { }
      })
    },
    unsubscribeQuotes() {
      etfBatchQuotesWsApi.unsubscribeQuotes()
      this.wsConnected = false
    },
    clearAll() {
      this.quotes = {}
      this.errors = {}
      this.loading = {}
      this.wsConnected = false
    }
  }
})
