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
    // 对于HTTP请求（getQuotes），直接使用HTTP接口，更可靠
    // SSE主要用于实时订阅，HTTP用于一次性获取数据
    return http.get(`/api/etf/quotes`, { params: { symbols: symbols.join(',') } })
      .then(response => {
        // 处理不同的响应格式
        let data = response.data
        // 如果响应有 data 字段，使用 data
        if (data && typeof data === 'object' && 'data' in data) {
          data = data.data
        }
        // 确保返回的是对象格式
        if (data && typeof data === 'object') {
          return { data: data as Record<string, Quote> }
        }
        // 如果数据为空，返回空对象
        return { data: {} }
      })
      .catch(error => {
        // 如果HTTP请求失败，记录错误但不抛出（让调用方处理）
        console.error('ETF批量报价HTTP请求失败:', error)
        throw error
      })
  }
}
