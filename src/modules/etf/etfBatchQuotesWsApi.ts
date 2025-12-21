import type { Schemas } from '@/types/generated/api-types'
import { etfBatchQuotesWebSocketService, type EtfBatchQuotesWsCallbacks } from './etfBatchQuotesWebSocketService'
import http from '@/api/http'

type Quote = Schemas.Quote

export const etfBatchQuotesWsApi = {
  subscribeQuotes(symbols: string[], callbacks: EtfBatchQuotesWsCallbacks) {
    this.unsubscribeQuotes()
    etfBatchQuotesWebSocketService.setCallbacks(callbacks)
    etfBatchQuotesWebSocketService.connect(symbols)
    return etfBatchQuotesWebSocketService
  },
  unsubscribeQuotes() {
    etfBatchQuotesWebSocketService.disconnect()
  },
  async subscribe(symbol: string, market: string) {
    await etfBatchQuotesWebSocketService.subscribe(symbol, market)
  },
  async unsubscribe(symbol: string, market: string) {
    await etfBatchQuotesWebSocketService.unsubscribe(symbol, market)
  },
  getQuotes(symbols: string[]): Promise<{ data: Record<string, Quote> }> {
    // 对于HTTP请求（getQuotes），直接使用HTTP接口，更可靠
    // SSE主要用于实时订阅，HTTP用于一次性获取数据
    return http.get(`/api/etf/quotes`, { 
      params: { symbols: symbols.join(',') },
      timeout: 10000 // 10秒超时，与后端4秒超时+缓冲时间匹配
    })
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
        // 如果是请求被取消（重复请求去重），静默处理
        if (error?.code === 'ERR_CANCELED' || 
            error?.name === 'CanceledError' || 
            error?.message === 'canceled' || 
            error?.message?.includes('canceled')) {
          // 静默处理取消的请求，这是正常的去重行为
          return { data: {} }
        }
        
        // 如果是超时错误，返回空数据而不是抛出错误
        if (error?.code === 'ECONNABORTED' || 
            error?.message?.includes('timeout') ||
            error?.response?.status === 504) {
          console.warn('ETF批量报价HTTP请求超时，返回空数据:', error)
          return { data: {} }
        }
        
        // 其他错误记录并抛出
        console.error('ETF批量报价HTTP请求失败:', error)
        throw error
      })
  }
}
