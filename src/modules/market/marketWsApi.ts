import { marketWebSocketService, type WebSocketCallbacks } from './websocketService'
import type { Schemas } from '../../types/generated/api-types'
import http from '../../api/http'

// 使用API生成的Quote类型
type Quote = Schemas.Quote

/**
 * 市场WebSocket API服务
 */
export const marketWsApi = {
  /**
   * 订阅股票报价数据
   * WebSocket: /api/market/ws/quote
   * 功能: 实时获取单只股票的报价数据
   * 参数: symbol, market
   * 返回: 股票报价数据
   */
  subscribeQuote(symbol: string, market: 'SH' | 'SZ', callbacks: WebSocketCallbacks) {
    console.log(`Attempting to subscribe to quote for ${symbol} (${market})`)
    
    // 先取消之前的订阅
    this.unsubscribeQuote()
    
    // 设置回调函数
    marketWebSocketService.setCallbacks(callbacks)
    
    // 连接到WebSocket服务器
    marketWebSocketService.connect(symbol, market)
    
    return marketWebSocketService
  },
  
  /**
   * 取消订阅股票报价数据
   */
  unsubscribeQuote() {
    console.log('Unsubscribing from previous quote subscription')
    marketWebSocketService.disconnect()
  },
  
  /**
   * 获取股票报价数据（兼容原有API接口）
   */
  getQuote(symbol: string, market: 'SH' | 'SZ'): Promise<{ data: Quote }> {
    // 如果已回退到HTTP，则使用HTTP请求
    if (marketWebSocketService.isFallbackToHttp()) {
      console.log('Using HTTP fallback for quote data')
      return http.get(`/api/market/quote`, {
        params: { symbol, market }
      }).then(response => ({ data: response.data }));
    }
    
    return new Promise((resolve, reject) => {
      const callbacks: WebSocketCallbacks = {
        onQuoteUpdate: (quote: Quote) => {
          resolve({ data: quote })
        },
        onError: (error: Error) => {
          // 如果是回退错误，则尝试使用HTTP
          if (error.message.includes('回退到HTTP')) {
            console.log('WebSocket failed, falling back to HTTP')
            http.get(`/api/market/quote`, {
              params: { symbol, market }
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
        this.subscribeQuote(symbol, market, callbacks)
      } catch (error) {
        reject(error)
      }
    })
  }
}