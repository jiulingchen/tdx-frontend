import { batchQuotesWebSocketService, type BatchQuotesWsCallbacks } from './batchQuotesWebSocketService'
import type { Schemas } from '@/types/generated/api-types'
import http from '@/api/http'

// 使用API生成的Quote类型
type Quote = Schemas.Quote

/**
 * 批量行情WebSocket API服务（使用二进制协议）
 */
export const batchQuotesWsApi = {
  /**
   * 订阅多个股票报价数据
   * WebSocket: /api/stock/ws/quotes
   * 功能: 实时获取多个股票的报价数据（支持增量更新和数据压缩）
   * 参数: symbols
   * 返回: 股票报价数据映射
   */
  subscribeQuotes(symbols: string[], callbacks: BatchQuotesWsCallbacks) {
    // 先取消之前的订阅
    this.unsubscribeQuotes()
    
    // 设置回调函数
    batchQuotesWebSocketService.setCallbacks(callbacks)
    
    // 连接到WebSocket服务器
    batchQuotesWebSocketService.connect(symbols)
    
    return batchQuotesWebSocketService
  },
  
  /**
   * 取消订阅股票报价数据
   */
  unsubscribeQuotes() {
    batchQuotesWebSocketService.disconnect()
  },
  
  /**
   * 动态订阅新标的
   */
  async subscribe(symbol: string, market: string) {
    await batchQuotesWebSocketService.subscribe(symbol, market)
  },
  
  /**
   * 动态取消订阅标的
   */
  async unsubscribe(symbol: string, market: string) {
    await batchQuotesWebSocketService.unsubscribe(symbol, market)
  },
  
  /**
   * 获取多个股票报价数据（兼容原有API接口）
   */
  getQuotes(symbols: string[]): Promise<{ data: Record<string, Quote> }> {
    // 如果WebSocket需要回退，直接使用HTTP请求
    if (batchQuotesWebSocketService.shouldFallbackToSSE()) {
      return http.get(`/api/stock/quotes`, {
        params: { symbols: symbols.join(',') }
      }).then(response => ({ data: response.data }));
    }
    
    // 尝试使用WebSocket，如果失败则回退到HTTP
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        // 5秒超时，回退到HTTP
        http.get(`/api/stock/quotes`, {
          params: { symbols: symbols.join(',') }
        }).then(response => {
          resolve({ data: response.data });
        }).catch(httpError => {
          reject(httpError);
        });
      }, 5000);
      
      const callbacks: BatchQuotesWsCallbacks = {
        onQuotesUpdate: (quotes: Record<string, Quote>) => {
          clearTimeout(timeout)
          resolve({ data: quotes })
        },
        onError: (error: Error) => {
          clearTimeout(timeout)
          // WebSocket失败，回退到HTTP
          http.get(`/api/stock/quotes`, {
            params: { symbols: symbols.join(',') }
          }).then(response => {
            resolve({ data: response.data });
          }).catch(httpError => {
            reject(httpError);
          });
        }
      }
      
      try {
        this.subscribeQuotes(symbols, callbacks)
      } catch (error) {
        clearTimeout(timeout)
        // 如果WebSocket连接失败，直接使用HTTP
        http.get(`/api/stock/quotes`, {
          params: { symbols: symbols.join(',') }
        }).then(response => {
          resolve({ data: response.data });
        }).catch(httpError => {
          reject(httpError);
        });
      }
    })
  }
}