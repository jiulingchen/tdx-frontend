import http from '../../api/http'
import { marketCache } from '../../utils/cache'
import { marketWebSocketService } from './websocketService'

// 定义股票项接口
export interface StockItem {
  symbol: string
  name: string
  market: 'SH' | 'SZ'
  lastPrice?: number
  change?: number
  changePercent?: number
  volume?: number
  turnover?: number
  [key: string]: any // 允许其他属性
}

// 定义分页响应接口
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  size: number
  pages: number
}

/**
 * 市场数据服务
 */
export const marketService = {
  /**
   * 获取股票报价数据（HTTP方式）
   * API: /api/market/quote
   * 功能: 获取单只股票的实时报价数据
   * 参数: symbol, market
   * 返回: 股票报价数据
   */
  async getQuote(symbol: string, market: 'SH' | 'SZ'): Promise<any> {
    const key = `quote:${symbol}:${market}`
    const hit = marketCache.get<any>(key)
    if (hit) {
      // 使用缓存数据
      return hit
    }

    try {
      // 发起API请求
      const res = await http.get('/api/market/quote', {
        params: { symbol, market },
        timeout: 30000
      })

      // 缓存1分钟（报价数据更新频率高）
      marketCache.set(key, res.data, 60000)
      // 数据缓存成功
      return res.data
    } catch (error: any) {
      // 检查是否是取消错误，如果是则检查是否有缓存可以返回
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        // 请求被取消，检查缓存
        // 对于取消的请求，检查是否有缓存可以返回
        const cached = marketCache.get<any>(key)
        if (cached) {
          // 返回缓存数据
          return cached
        }
        throw error
      }
      throw new Error(`获取${symbol}的报价失败: ${error?.response?.data?.message || error?.message || '网络错误'}`)
    }
  },

  /**
   * 订阅股票报价数据（WebSocket方式）
   * WebSocket: /api/market/ws/quote
   * 功能: 实时订阅单只股票的报价数据
   * 参数: symbol, market, callbacks
   */
  subscribeQuote(symbol: string, market: 'SH' | 'SZ', callbacks: any) {
    try {
      marketWebSocketService.setCallbacks(callbacks)
      marketWebSocketService.connect(symbol, market)
      return marketWebSocketService
    } catch (error: any) {
      throw new Error(`订阅${symbol}的报价失败: ${error?.message || '网络错误'}`)
    }
  },

  /**
   * 取消订阅股票报价数据
   */
  unsubscribeQuote() {
    marketWebSocketService.disconnect()
  },

  /**
   * 获取K线数据
   * API: /api/market/kline
   * 功能: 获取股票的K线图表数据
   * 参数: symbol, market, period, limit
   * 返回: K线数据列表
   */
  async getKline(symbol: string, market: 'SH' | 'SZ', period: string = 'day', limit: number = 200): Promise<any> {
    const key = `kline:${symbol}:${market}:${period}:${limit}`
    const hit = marketCache.get<any>(key)
    if (hit) return hit

    try {
      const res = await http.get('/api/market/kline', {
        params: { symbol, market, period, limit },
        timeout: 30000
      })

      // 缓存5分钟（K线数据更新频率中等）
      marketCache.set(key, res.data, 300000)
      return res.data
    } catch (error: any) {
      // 检查是否是取消错误，如果是则直接抛出原始错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      throw new Error(`获取${symbol}的K线数据失败: ${error?.response?.data?.message || error?.message || '网络错误'}`)
    }
  },

  /**
   * 获取最新提示数据
   * API: /api/market/latest-tips
   * 功能: 获取股票的最新提示信息
   * 参数: symbol, market, limit
   * 返回: 最新提示数据列表
   */
  async getLatestTips(symbol: string, market: 'SH' | 'SZ', limit: number = 1): Promise<any> {
    const key = `latest-tips:${symbol}:${market}:${limit}`
    const hit = marketCache.get<any>(key)
    if (hit) return hit

    try {
      const res = await http.get('/api/market/latest-tips', {
        params: { symbol, market, limit },
        timeout: 30000
      })

      // 缓存10分钟（提示数据更新频率较低）
      marketCache.set(key, res.data, 600000)
      return res.data
    } catch (error: any) {
      // 检查是否是取消错误，如果是则直接抛出原始错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      throw new Error(`获取${symbol}的最新提示失败: ${error?.response?.data?.message || error?.message || '网络错误'}`)
    }
  },

  /**
   * 获取行业分析数据
   * API: /api/market/industry-analysis
   * 功能: 获取股票的行业分析信息
   * 参数: symbol, market, limit
   * 返回: 行业分析数据
   */
  async getIndustryAnalysis(symbol: string, market: 'SH' | 'SZ', limit: number = 1): Promise<any> {
    const key = `industry-analysis:${symbol}:${market}:${limit}`
    const hit = marketCache.get<any>(key)
    if (hit) return hit

    try {
      const res = await http.get('/api/market/industry-analysis', {
        params: { symbol, market, limit },
        timeout: 30000
      })

      // 缓存30分钟（行业分析数据更新频率较低）
      marketCache.set(key, res.data, 1800000)
      return res.data
    } catch (error: any) {
      // 检查是否是取消错误，如果是则直接抛出原始错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      throw new Error(`获取${symbol}的行业分析失败: ${error?.response?.data?.message || error?.message || '网络错误'}`)
    }
  },

  /**
   * 获取市场概览数据
   * API: /api/market/list
   * 功能: 获取市场总体概览信息（深市和沪市股票数量等）
   * 返回: 市场概览数据
   */
  async getMarketOverview(): Promise<{szCount: number, shCount: number, totalVolume: number, totalAmount: number}> {
    try {
      // 获取深市股票数量
      const szResponse = await http.get('/api/market/list', {
        params: { market: 'SZ' },
        timeout: 30000
      });

      // 获取沪市股票数量
      const shResponse = await http.get('/api/market/list', {
        params: { market: 'SH' },
        timeout: 30000
      });

      // 从响应中提取股票数量
      const szCount = szResponse.data?.count || 0;
      const shCount = shResponse.data?.count || 0;

      // 这里我们简单地返回股票数量，实际的总成交量和总成交额需要其他API支持
      // 目前先返回0，后续可以根据实际需求调整
      return {
        szCount,
        shCount,
        totalVolume: 0,  // 需要其他API支持
        totalAmount: 0   // 需要其他API支持
      };
    } catch (error: any) {
      // 检查是否是取消错误，如果是则直接抛出原始错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      throw new Error(`获取市场概览失败: ${error?.response?.data?.message || error?.message || '网络错误'}`)
    }
  },

  /**
   * 获取公司大事数据
   * API: /api/market/company-events
   * 功能: 获取公司重要事件、公告等信息
   * 参数: symbol, market, limit
   * 返回: 公司大事数据列表
   */
  async getCompanyEvents(symbol: string, market: 'SH' | 'SZ' = 'SZ', limit: number = 1): Promise<any> {
    const key = `company-events:${symbol}:${market}:${limit}`
    const hit = marketCache.get<any>(key)
    if (hit) return hit

    try {
      const res = await http.get('/api/market/company-events', {
        params: {
          symbol,
          market,
          limit
        },
        timeout: 30000
      })

      // 缓存30分钟（公司大事数据更新频率中等）
      marketCache.set(key, res.data, 1800000)
      return res.data
    } catch (error: any) {
      // 检查是否是取消错误，如果是则直接抛出原始错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      throw new Error(`获取${symbol}的公司大事失败: ${error?.response?.data?.message || error?.message || '网络错误'}`)
    }
  }
}