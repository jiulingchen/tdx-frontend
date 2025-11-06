import { etfWebSocketService, type EtfWebSocketCallbacks } from './etfWebsocketService'
import type { RealTimeQuoteData } from '@/components/Common/RealTimeQuote/types'
import { fetchEtfQuote } from '@/components/Common/RealTimeQuote/adapters/etfAdapter'

/**
 * ETF WebSocket API服务
 */
export const etfWsApi = {
  /**
   * 订阅ETF报价数据
   * WebSocket: /api/etf/ws/quote
   * 功能: 实时获取单只ETF的报价数据
   * 参数: symbol, market
   * 返回: ETF报价数据
   */
  subscribeQuote(symbol: string, market: 'SH' | 'SZ', callbacks: EtfWebSocketCallbacks) {
    // 先取消之前的订阅
    this.unsubscribeQuote()
    
    // 设置回调函数
    etfWebSocketService.setCallbacks(callbacks)
    
    // 连接到WebSocket服务器
    etfWebSocketService.connect(symbol, market)
    
    return etfWebSocketService
  },
  
  /**
   * 取消订阅ETF报价数据
   */
  unsubscribeQuote() {
    etfWebSocketService.disconnect()
  },
  
  /**
   * 获取ETF报价数据（兼容原有API接口）
   */
  getQuote(symbol: string, market: 'SH' | 'SZ'): Promise<{ data: RealTimeQuoteData }> {
    // 如果已回退到HTTP，则使用HTTP请求
    if (etfWebSocketService.isFallbackToHttp()) {
      return fetchEtfQuote(symbol, market).then(data => {
        return { data }
      })
    }
    
    return new Promise((resolve, reject) => {
      const callbacks: EtfWebSocketCallbacks = {
        onQuoteUpdate: (quote: RealTimeQuoteData) => {
          resolve({ data: quote })
        },
        onError: (error: Error) => {
          // 如果是回退错误，则尝试使用HTTP
          if (error.message.includes('回退到HTTP')) {
            fetchEtfQuote(symbol, market).then(data => {
              resolve({ data })
            }).catch(httpError => {
              reject(httpError)
            })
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

