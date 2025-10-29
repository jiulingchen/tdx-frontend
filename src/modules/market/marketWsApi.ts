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
    // 参数验证：确保 symbol 和 market 有效
    if (!symbol || !market || symbol === 'null' || market === 'null' || 
        symbol.trim() === '' || market.trim() === '') {
      console.warn('WebSocket订阅失败：参数无效', { symbol, market })
      const errorMessage = new Error('WebSocket订阅失败：symbol 或 market 参数无效')
      callbacks.onError?.(errorMessage)
      return marketWebSocketService
    }
    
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
    marketWebSocketService.disconnect()
  },
  
  /**
   * 获取股票报价数据（兼容原有API接口）
   */
  getQuote(symbol: string, market: 'SH' | 'SZ'): Promise<{ data: Quote }> {
    // 如果已回退到HTTP，则使用HTTP请求
    if (marketWebSocketService.isFallbackToHttp()) {
      return http.get(`/api/market/quote`, {
        params: { symbol, market }
      }).then(response => ({ data: response.data }));
    }
    
    // 使用HTTP轮询方式获取初始数据（不建立WebSocket连接）
    return http.get(`/api/market/quote`, {
      params: { symbol, market }
    }).then(response => ({ data: response.data }));
  }
}