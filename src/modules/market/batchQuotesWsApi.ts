import { batchQuotesWsService, type BatchQuotesWsCallbacks } from './batchQuotesWsService'
import type { Schemas } from '../../types/generated/api-types'
import http from '../../api/http'

// 使用API生成的Quote类型
type Quote = Schemas.Quote

/**
 * 批量行情WebSocket API服务
 */
export const batchQuotesWsApi = {
  /**
   * 订阅多个股票报价数据
   * WebSocket: /api/market/ws/quotes
   * 功能: 实时获取多个股票的报价数据
   * 参数: symbols
   * 返回: 股票报价数据映射
   */
  subscribeQuotes(symbols: string[], callbacks: BatchQuotesWsCallbacks) {
    console.log(`Attempting to subscribe to quotes for symbols: ${symbols.join(',')}`)
    
    // 先取消之前的订阅
    this.unsubscribeQuotes()
    
    // 设置回调函数
    batchQuotesWsService.setCallbacks(callbacks)
    
    // 连接到WebSocket服务器
    batchQuotesWsService.connect(symbols)
    
    return batchQuotesWsService
  },
  
  /**
   * 取消订阅股票报价数据
   */
  unsubscribeQuotes() {
    console.log('Unsubscribing from previous quotes subscription')
    batchQuotesWsService.disconnect()
  },
  
  /**
   * 获取多个股票报价数据（兼容原有API接口）
   */
  getQuotes(symbols: string[]): Promise<{ data: Record<string, Quote> }> {
    // 如果已回退到HTTP，则使用HTTP请求
    if (batchQuotesWsService.isFallbackToHttp()) {
      console.log('Using HTTP fallback for quotes data')
      return http.get(`/api/market/quotes`, {
        params: { symbols: symbols.join(',') }
      }).then(response => ({ data: response.data }));
    }
    
    return new Promise((resolve, reject) => {
      const callbacks: BatchQuotesWsCallbacks = {
        onQuotesUpdate: (quotes: Record<string, Quote>) => {
          resolve({ data: quotes })
        },
        onError: (error: Error) => {
          // 如果是回退错误，则尝试使用HTTP
          if (error.message.includes('回退到HTTP')) {
            console.log('WebSocket failed, falling back to HTTP')
            http.get(`/api/market/quotes`, {
              params: { symbols: symbols.join(',') }
            }).then(response => {
              resolve({ data: response.data });
            }).catch(httpError => {
              reject(httpError);
            });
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