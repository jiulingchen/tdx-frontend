import { marketWsApi } from './marketWsApi'
import type { Schemas } from '../../types/generated/api-types'
import { marketCache } from '../../utils/cache'

// 使用API生成的Quote类型
type Quote = Schemas.Quote

/**
 * 市场WebSocket服务
 * 提供与marketService.ts相同接口，但使用WebSocket进行实时数据传输
 */
export const marketServiceWs = {
  /**
   * 获取股票报价数据（WebSocket方式）
   * WebSocket: /api/market/ws/quote
   * 功能: 实时获取单只股票的报价数据
   * 参数: symbol, market
   * 返回: 股票报价数据
   */
  async getQuote(symbol: string, market: 'SH' | 'SZ'): Promise<{ data: Quote }> {
    const key = `quote:${symbol}:${market}`
    const hit = marketCache.get<Quote>(key)
    if (hit) {
      // 使用缓存数据
      return { data: hit }
    }

    try {
      // 使用WebSocket API获取数据
      const response = await marketWsApi.getQuote(symbol, market)
      
      // 缓存1分钟（报价数据更新频率高）
      marketCache.set(key, response.data, 60000)
      // 数据缓存成功
      return response
    } catch (error: any) {
      throw new Error(`获取${symbol}的报价失败: ${error?.message || '网络错误'}`)
    }
  },

  /**
   * 订阅股票报价数据（WebSocket方式）
   * WebSocket: /api/market/ws/quote
   * 功能: 实时订阅单只股票的报价数据
   * 参数: symbol, market, callbacks
   * 返回: WebSocket服务实例
   */
  subscribeQuote(symbol: string, market: 'SH' | 'SZ', callbacks: any) {
    try {
      const wsService = marketWsApi.subscribeQuote(symbol, market, callbacks)
      return wsService
    } catch (error: any) {
      throw new Error(`订阅${symbol}的报价失败: ${error?.message || '网络错误'}`)
    }
  },

  /**
   * 取消订阅股票报价数据
   */
  unsubscribeQuote() {
    marketWsApi.unsubscribeQuote()
  }
}