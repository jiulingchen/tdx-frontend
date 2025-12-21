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
            
            // 转换为 Schemas.Quote 格式（适配字段映射）
            if (quoteData) {
              // 字段映射：使用 ?? 而不是 ||，避免0值被误判
              const lastPriceRaw = quoteData.last_price ?? quoteData.lastPrice ?? quoteData.last
              const prevCloseRaw = quoteData.pre_close ?? quoteData.preClose ?? quoteData.prevClose ?? quoteData.preClosePrice
              const openRaw = quoteData.open ?? quoteData.open_price
              const highRaw = quoteData.high ?? quoteData.high_price
              const lowRaw = quoteData.low ?? quoteData.low_price
              const amountRaw = quoteData.amount ?? quoteData.turnover
              
              // 数值转换：确保正确处理数字类型（包括0值）
              const lastNum = typeof lastPriceRaw === 'string' 
                ? (isNaN(parseFloat(lastPriceRaw)) ? undefined : parseFloat(lastPriceRaw))
                : (typeof lastPriceRaw === 'number' ? lastPriceRaw : undefined)
              const prevCloseNum = typeof prevCloseRaw === 'string'
                ? (isNaN(parseFloat(prevCloseRaw)) ? undefined : parseFloat(prevCloseRaw))
                : (typeof prevCloseRaw === 'number' ? prevCloseRaw : undefined)
              const openNum = typeof openRaw === 'string'
                ? (isNaN(parseFloat(openRaw)) ? undefined : parseFloat(openRaw))
                : (typeof openRaw === 'number' ? openRaw : undefined)
              const highNum = typeof highRaw === 'string'
                ? (isNaN(parseFloat(highRaw)) ? undefined : parseFloat(highRaw))
                : (typeof highRaw === 'number' ? highRaw : undefined)
              const lowNum = typeof lowRaw === 'string'
                ? (isNaN(parseFloat(lowRaw)) ? undefined : parseFloat(lowRaw))
                : (typeof lowRaw === 'number' ? lowRaw : undefined)
              const volumeNum = typeof quoteData.volume === 'string'
                ? (isNaN(parseFloat(quoteData.volume)) ? 0 : parseFloat(quoteData.volume))
                : (typeof quoteData.volume === 'number' ? quoteData.volume : 0)
              const amountNum = typeof amountRaw === 'string'
                ? (isNaN(parseFloat(amountRaw)) ? 0 : parseFloat(amountRaw))
                : (typeof amountRaw === 'number' ? amountRaw : 0)
              
              const quote: Schemas.Quote = {
                symbol: quoteData.symbol || symbol,
                name: quoteData.name || '',
                market: quoteData.market || market,
                // 使用转换后的数值，如果为undefined则使用0（但会在显示时检查）
                last: lastNum !== undefined ? lastNum : 0,
                pre_close: prevCloseNum !== undefined ? prevCloseNum : 0,
                open: openNum !== undefined ? openNum : 0,
                high: highNum !== undefined ? highNum : 0,
                low: lowNum !== undefined ? lowNum : 0,
                volume: volumeNum,
                amount: amountNum,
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
            // 字段映射：使用 ?? 而不是 ||，避免0值被误判
            const lastPriceRaw = quote.last_price ?? quote.lastPrice ?? quote.last
            const prevCloseRaw = quote.pre_close ?? quote.preClose ?? quote.prevClose ?? quote.preClosePrice
            const openRaw = quote.open ?? quote.open_price
            const highRaw = quote.high ?? quote.high_price
            const lowRaw = quote.low ?? quote.low_price
            const amountRaw = quote.amount ?? quote.turnover
            
            // 数值转换：确保正确处理数字类型（包括0值）
            const lastNum = typeof lastPriceRaw === 'string' 
              ? (isNaN(parseFloat(lastPriceRaw)) ? undefined : parseFloat(lastPriceRaw))
              : (typeof lastPriceRaw === 'number' ? lastPriceRaw : undefined)
            const prevCloseNum = typeof prevCloseRaw === 'string'
              ? (isNaN(parseFloat(prevCloseRaw)) ? undefined : parseFloat(prevCloseRaw))
              : (typeof prevCloseRaw === 'number' ? prevCloseRaw : undefined)
            const openNum = typeof openRaw === 'string'
              ? (isNaN(parseFloat(openRaw)) ? undefined : parseFloat(openRaw))
              : (typeof openRaw === 'number' ? openRaw : undefined)
            const highNum = typeof highRaw === 'string'
              ? (isNaN(parseFloat(highRaw)) ? undefined : parseFloat(highRaw))
              : (typeof highRaw === 'number' ? highRaw : undefined)
            const lowNum = typeof lowRaw === 'string'
              ? (isNaN(parseFloat(lowRaw)) ? undefined : parseFloat(lowRaw))
              : (typeof lowRaw === 'number' ? lowRaw : undefined)
            const volumeNum = typeof quote.volume === 'string'
              ? (isNaN(parseFloat(quote.volume)) ? 0 : parseFloat(quote.volume))
              : (typeof quote.volume === 'number' ? quote.volume : 0)
            const amountNum = typeof amountRaw === 'string'
              ? (isNaN(parseFloat(amountRaw)) ? 0 : parseFloat(amountRaw))
              : (typeof amountRaw === 'number' ? amountRaw : 0)
            
            // 适配数据格式：确保字段映射正确
            const adaptedQuote: EtfQuote = {
              ...quote,
              // 使用转换后的数值，如果为undefined则使用0（但会在显示时检查）
              last: lastNum !== undefined ? lastNum : 0,
              pre_close: prevCloseNum !== undefined ? prevCloseNum : 0,
              open: openNum !== undefined ? openNum : 0,
              high: highNum !== undefined ? highNum : 0,
              low: lowNum !== undefined ? lowNum : 0,
              volume: volumeNum,
              amount: amountNum,
              timestamp: quote.timestamp || new Date().toISOString(),
              symbol: quote.symbol || symbol,
              name: quote.name || '',
              market: quote.market || 'SZ'
            }
            
            const market = adaptedQuote.market || 'SZ'
            const key = `${adaptedQuote.symbol}:${market}`
            this.quotes[key] = adaptedQuote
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
