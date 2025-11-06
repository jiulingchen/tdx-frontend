import type { Schemas } from '@/types/generated/api-types'
import { etfBatchQuotesWsService, type EtfBatchQuotesWsCallbacks } from './etfBatchQuotesWsService'
import http from '@/api/http'

type Quote = Schemas.Quote

export const etfBatchQuotesWsApi = {
  subscribeQuotes(symbols: string[], callbacks: EtfBatchQuotesWsCallbacks) {
    this.unsubscribeQuotes()
    etfBatchQuotesWsService.setCallbacks(callbacks)
    etfBatchQuotesWsService.connect(symbols)
    return etfBatchQuotesWsService
  },
  unsubscribeQuotes() {
    etfBatchQuotesWsService.disconnect()
  },
  getQuotes(symbols: string[]): Promise<{ data: Record<string, Quote> }> {
    if (etfBatchQuotesWsService.isFallbackToHttp()) {
      return http.get(`/api/etf/quotes`, { params: { symbols: symbols.join(',') } }).then(response => ({ data: response.data }))
    }
    return new Promise((resolve, reject) => {
      const callbacks: EtfBatchQuotesWsCallbacks = {
        onQuotesUpdate: (quotes: Record<string, Quote>) => {
          resolve({ data: quotes })
        },
        onError: (error: Error) => {
          if (error.message.includes('回退到HTTP')) {
            http.get(`/api/etf/quotes`, { params: { symbols: symbols.join(',') } }).then(response => {
              resolve({ data: response.data })
            }).catch(httpError => {
              reject(httpError)
            })
          } else {
            reject(error)
          }
        }
      }
      try {
        this.subscribeQuotes(symbols, callbacks)
      } catch (error) {
        reject(error)
      }
    })
  }
}
