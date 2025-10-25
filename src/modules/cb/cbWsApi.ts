import { cbWebSocketService, type CbWebSocketCallbacks } from './cbWebsocketService'
import type { ConvertibleBondQuote } from './types/cbTypes'
import { CbApiService } from './cbApiService'

/**
 * 可转债WebSocket API服务
 */
export const cbWsApi = {
  /**
   * 订阅可转债报价数据
   * WebSocket: /api/cb/ws/quote
   * 功能: 实时获取单只可转债的报价数据
   * 参数: symbol, market
   * 返回: 可转债报价数据
   */
  subscribeQuote(symbol: string, market: 'SH' | 'SZ', callbacks: CbWebSocketCallbacks) {
    console.log(`Attempting to subscribe to quote for ${symbol} (${market})`)
    
    // 先取消之前的订阅
    this.unsubscribeQuote()
    
    // 设置回调函数
    cbWebSocketService.setCallbacks(callbacks)
    
    // 连接到WebSocket服务器
    cbWebSocketService.connect(symbol, market)
    
    return cbWebSocketService
  },
  
  /**
   * 取消订阅可转债报价数据
   */
  unsubscribeQuote() {
    console.log('Unsubscribing from previous quote subscription')
    cbWebSocketService.disconnect()
  },
  
  /**
   * 获取可转债报价数据（兼容原有API接口）
   */
  getQuote(symbol: string, market: 'SH' | 'SZ'): Promise<{ data: ConvertibleBondQuote }> {
    // 如果已回退到HTTP，则使用HTTP请求
    if (cbWebSocketService.isFallbackToHttp()) {
      console.log('Using HTTP fallback for quote data')
      return CbApiService.quote.getQuote({ symbol, market }).then(response => {
        if (response.success && response.data) {
          return { data: response.data };
        } else {
          throw new Error(response.message || '获取数据失败');
        }
      });
    }
    
    return new Promise((resolve, reject) => {
      const callbacks: CbWebSocketCallbacks = {
        onQuoteUpdate: (quote: ConvertibleBondQuote) => {
          resolve({ data: quote })
        },
        onError: (error: Error) => {
          // 如果是回退错误，则尝试使用HTTP
          if (error.message.includes('回退到HTTP')) {
            console.log('WebSocket failed, falling back to HTTP')
            CbApiService.quote.getQuote({ symbol, market }).then(response => {
              if (response.success && response.data) {
                resolve({ data: response.data });
              } else {
                reject(new Error(response.message || '获取数据失败'));
              }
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