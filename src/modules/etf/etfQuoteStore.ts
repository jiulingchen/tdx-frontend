import { defineStore } from 'pinia'
import type { Schemas } from '@/types/generated/api-types'
import { etfBatchQuotesWsApi } from './etfBatchQuotesWsApi'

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
        // 可接入HTTP接口，暂时支持
        const response = await etfBatchQuotesWsApi.getQuotes([symbol])
        const quotes = response.data || {}
        if (quotes[symbol]) {
          this.quotes[key] = quotes[symbol]
          this.errors[key] = null
        } else {
          this.errors[key] = '无ETF行情数据'
        }
        return quotes[symbol]
      } catch (error: any) {
        this.errors[key] = error?.message || '获取ETF行情失败'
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
