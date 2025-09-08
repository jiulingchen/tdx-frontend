import http from './http'
import { marketCache } from '../utils/cache'

// 根据后端Swagger文档定义的Quote模型
export interface Quote {
  symbol: string
  market: 'SH' | 'SZ'
  name?: string
  last: number
  open: number
  high: number
  low: number
  pre_close: number
  volume: number
  amount: number
  timestamp: string
}

// 根据后端Swagger文档定义的Bar模型
export interface Bar {
  symbol: string
  market: 'SH' | 'SZ'
  category: string
  time: string
  open: number
  high: number
  low: number
  close: number
  volume: number
  amount: number
}

export interface BarsResponse {
  symbol: string
  market: 'SH' | 'SZ'
  category: string
  count: number
  bars: Bar[]
}

// 前端使用的OHLCV数据格式
export interface OhlcvBar {
  time?: string
  timestamp?: string
  date?: string
  t?: string
  open: number
  high: number
  low: number
  close: number
  volume?: number
  amount?: number
}

// 股票列表项
export interface StockItem {
  symbol: string
  name: string
  market: 'SH' | 'SZ'
  industry?: string
  sector?: string
}

// 分页响应
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  size: number
  pages: number
}

// 市场数据API
export const marketApi = {
  /**
   * 获取单只标的实时报价
   * API: /api/market/quote
   * 功能: 实时价格、涨跌幅、成交量
   * 参数: symbol, market (SH/SZ)
   * 返回: Quote模型
   */
  async getQuote(symbol: string, market: 'SH' | 'SZ' = 'SZ'): Promise<Quote> {
    const key = `quote:${symbol}:${market}`
    const hit = marketCache.get<Quote>(key)
    if (hit) return hit
    
    try {
      const res = await http.get('/api/market/quote', { 
        params: { symbol, market },
        timeout: 30000  // 增加超时时间到30秒
      })
      
      // 验证返回数据
      if (!res.data || typeof res.data !== 'object') {
        throw new Error('Invalid response format')
      }
      
      const quote: Quote = {
        symbol: res.data.symbol,
        market: res.data.market,
        name: res.data.name,
        last: Number(res.data.last),
        open: Number(res.data.open),
        high: Number(res.data.high),
        low: Number(res.data.low),
        pre_close: Number(res.data.pre_close),
        volume: Number(res.data.volume),
        amount: Number(res.data.amount),
        timestamp: res.data.timestamp
      }
      
      // 缓存10秒（实时数据）
      marketCache.set(key, quote, 10000)
      return quote
    } catch (error: any) {
      console.error('Failed to fetch quote:', error)
      // 检查是否是取消错误，如果是则直接抛出原始错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      throw new Error(`获取${symbol}的实时报价失败: ${error?.response?.data?.message || error?.message || '网络错误'}`)
    }
  },

  /**
   * 获取历史K线数据
   * API: /api/market/bars
   * 功能: 历史OHLCV数据
   * 参数: symbol, market, period, limit, adjust
   * 返回: Bar模型数组
   */
  async getBars(symbol: string, market: 'SH' | 'SZ' = 'SZ', period: string = 'day', limit: number = 200, adjust: 'none'|'qfq'|'hfq' = 'none'): Promise<Bar[]> {
    const key = `bars:${symbol}:${market}:${period}:${limit}:${adjust}`
    const hit = marketCache.get<Bar[]>(key)
    if (hit) return hit
    
    try {
      const res = await http.get('/api/market/bars', {
        params: {
          symbol,
          market,
          category: period,
          limit,
          adjust
        },
        timeout: 30000
      })
      
      const data: BarsResponse = res.data
      const bars = Array.isArray(data?.bars) ? data.bars : []
      // 缓存30秒
      marketCache.set(key, bars, 30000)
      return bars
    } catch (error: any) {
      console.error('Failed to fetch bars:', error)
      // 检查是否是取消错误，如果是则直接抛出原始错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      throw new Error(`获取${symbol}的K线失败: ${error?.response?.data?.message || error?.message || '网络错误'}`)
    }
  },

  /**
   * 获取实时K线数据
   * API: /api/market/realtime-bars
   * 功能: 当日实时K线更新
   * 参数: symbol, market
   * 返回: 实时Bar数据
   */
  async getRealtimeBars(symbol: string, market: 'SH' | 'SZ' = 'SZ', period: string = '1m', limit: number = 100, adjust: 'none'|'qfq'|'hfq' = 'none'): Promise<Bar[]> {
    const key = `realtime-bars:${symbol}:${market}:${period}:${limit}:${adjust}`
    const hit = marketCache.get<Bar[]>(key)
    if (hit) return hit
    
    try {
      const res = await http.get('/api/market/realtime-bars', {
        params: {
          symbol,
          market,
          category: period,
          limit,
          adjust
        },
        timeout: 30000  // 增加超时时间到30秒
      })
      
      const data: BarsResponse = res.data
      const bars = Array.isArray(data?.bars) ? data.bars : []
      // 缓存5秒（实时数据）
      marketCache.set(key, bars, 5000)
      return bars
    } catch (error: any) {
      console.error('Failed to fetch realtime bars:', error)
      // 检查是否是取消错误，如果是则直接抛出原始错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      throw new Error(`获取${symbol}的实时K线数据失败: ${error?.response?.data?.message || error?.message || '网络错误'}`)
    }
  },

  /**
   * 获取股票列表
   * API: /api/market/list
   * 功能: 股票代码、名称、市场分类
   * 参数: market, limit (可选)
   * 返回: 股票列表
   */
  async getStockList(market?: 'SH' | 'SZ', limit?: number): Promise<{market: string, count: number, items: StockItem[]}> {
    const key = `stock-list:${market || 'all'}:${limit || 'all'}`
    const hit = marketCache.get<{market: string, count: number, items: StockItem[]}>(key)
    if (hit) return hit
    
    try {
      const params: any = {}
      if (market) params.market = market
      if (limit) params.limit = limit
      
      const res = await http.get('/api/market/list', { params })
      
      // 缓存5分钟
      marketCache.set(key, res.data, 300000)
      return res.data
    } catch (error: any) {
      console.error('Failed to fetch stock list:', error)
      // 检查是否是取消错误，如果是则直接抛出原始错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      throw new Error(`获取股票列表失败: ${error?.response?.data?.message || error?.message || '网络错误'}`)
    }
  },

  /**
   * 获取分页股票列表
   * API: /api/market/list-paged
   * 功能: 支持分页的股票列表
   * 参数: market, page, size, sort_by
   * 返回: 分页结果 + 总数
   */
  async getStockListPaged(market?: 'SH' | 'SZ', page: number = 1, size: number = 100, sortBy?: string): Promise<PaginatedResponse<StockItem>> {
    const key = `stock-list-paged:${market || 'all'}:${page}:${size}:${sortBy || 'default'}`
    const hit = marketCache.get<PaginatedResponse<StockItem>>(key)
    if (hit) return hit
    
    try {
      const params: any = { page, size }
      if (market) params.market = market
      if (sortBy) params.sort_by = sortBy
      
      console.log('Making API request to /api/market/list-paged with params:', params);
      
      const res = await http.get('/api/market/list-paged', { 
        params,
        timeout: 30000 // 确保使用30秒超时
      })
      console.log('API response:', res);
      
      const raw = res.data || {}
      console.log('Raw API data:', raw);
      
      // 处理嵌套的数据结构
      let items = []
      let total = 0
      
      if (raw.items && typeof raw.items === 'object') {
        // 如果items是一个对象，尝试提取其中的data数组
        items = Array.isArray(raw.items.data) ? raw.items.data : (Array.isArray(raw.items) ? raw.items : [])
        total = typeof raw.items.total === 'number' ? raw.items.total : (typeof raw.count === 'number' ? raw.count : items.length)
      } else {
        // 如果items是直接的数组
        items = Array.isArray(raw?.data) ? raw.data : (Array.isArray(raw?.items) ? raw.items : [])
        total = (typeof raw?.total === 'number' ? raw.total : (typeof raw?.count === 'number' ? raw.count : items.length))
      }
      
      console.log('Processed items:', items, 'Total:', total);
      
      const currentPage = typeof raw?.page === 'number' ? raw.page : page
      const pageSize = typeof raw?.size === 'number' ? raw.size : size
      const pages = typeof raw?.pages === 'number' ? raw.pages : Math.ceil((total || 0) / (pageSize || 1))
      
      const result = { data: items, total, page: currentPage, size: pageSize, pages }
      console.log('Final result:', result);
      
      // 缓存5分钟
      marketCache.set(key, result, 300000)
      return result
    } catch (error: any) {
      console.error('Failed to fetch stock list paged:', error)
      console.error('Error config:', error.config);
      // 检查是否是取消错误，如果是则直接抛出原始错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      throw error
    }
  },

  /**
   * 获取分时数据
   * API: /api/market/time-sharing
   * 功能: 当日分时价格、成交量
   * 参数: symbol, market
   * 返回: 分时数据数组
   */
  async getTimeSharing(symbol: string, market: 'SH' | 'SZ' = 'SZ'): Promise<any[]> {
    const key = `time-sharing:${symbol}:${market}`
    const hit = marketCache.get<any[]>(key)
    if (hit) return hit
    
    try {
      const res = await http.get('/api/market/time-sharing', {
        params: {
          symbol,
          market
        },
        timeout: 30000  // 增加超时时间到30秒
      })
      
      const data = Array.isArray(res.data) ? res.data : []
      // 缓存1分钟（分时数据）
      marketCache.set(key, data, 60000)
      return data
    } catch (error: any) {
      console.error('Failed to fetch time sharing:', error)
      // 检查是否是取消错误，如果是则直接抛出原始错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      throw new Error(`获取${symbol}的分时数据失败: ${error?.response?.data?.message || error?.message || '网络错误'}`)
    }
  },

  /**
   * 多市场OHLCV数据
   * API: /api/multi-market/api/multi-market/ohlcv
   * 功能: 跨市场标准化数据
   * 参数: symbol, limit
   * 返回: 标准化OHLCV数据
   */
  async getMultiMarketOhlcv(symbol: string, limit: number = 200): Promise<any> {
    const key = `multi-market-ohlcv:${symbol}:${limit}`
    const hit = marketCache.get<any>(key)
    if (hit) return hit
    
    try {
      const res = await http.get('/api/multi-market/ohlcv', { 
        params: { symbol, limit } 
      })
      
      // 转换后端数据格式为前端期望的格式
      const backendData = res.data
      if (backendData && backendData.success && backendData.data) {
        const { data } = backendData
        const bars: OhlcvBar[] = []
        
        // 将后端的数据数组转换为bars格式
        const length = data.close?.length || 0
        for (let i = 0; i < length; i++) {
          bars.push({
            time: new Date(Date.now() - (length - i - 1) * 86400000).toISOString().slice(0, 10),
            open: data.open?.[i] || 0,
            high: data.high?.[i] || 0,
            low: data.low?.[i] || 0,
            close: data.close?.[i] || 0,
            volume: data.volume?.[i] || 0
          })
        }
        
        const transformedData = {
          success: true,
          market: backendData.market,
          symbol: backendData.symbol,
          bars: bars,
          data: backendData.data // 保留原始数据
        }
        
        // 缓存5分钟
        marketCache.set(key, transformedData, 300000)
        return transformedData
      }
      
      // 如果数据格式不符合预期，返回原始数据
      marketCache.set(key, res.data, 300000)
      return res.data
    } catch (error: any) {
      console.error('Failed to fetch multi-market OHLCV data:', error)
      // 检查是否是取消错误，如果是则直接抛出原始错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      throw new Error(`获取${symbol}的多市场K线数据失败: ${error?.response?.data?.message || error?.message || '网络错误'}`)
    }
  },

  /**
   * 系统健康检查
   * API: /health
   */
  async health(): Promise<any> {
    try {
      const res = await http.get('/health')
      return res.data
    } catch (error: any) {
      console.error('Health check failed:', error)
      // 检查是否是取消错误，如果是则直接抛出原始错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      throw new Error(`健康检查失败: ${error?.response?.data?.message || error?.message || '网络错误'}`)
    }
  },

  /**
   * 获取公司基本信息
   * API: /api/market/company-profile
   * 功能: 公司概况、主营业务、行业分类
   * 参数: symbol, market
   * 返回: 公司详细信息
   */
  async getCompanyProfile(symbol: string, market: 'SH' | 'SZ' = 'SZ'): Promise<any> {
    const key = `company-profile:${symbol}:${market}`
    const hit = marketCache.get<any>(key)
    if (hit) return hit
    
    try {
      const res = await http.get('/api/market/company-profile', {
        params: {
          symbol,
          market
        },
        timeout: 30000
      })
      
      // 缓存1小时（公司信息变化不频繁）
      marketCache.set(key, res.data, 3600000)
      return res.data
    } catch (error: any) {
      console.error('Failed to fetch company profile:', error)
      // 检查是否是取消错误，如果是则直接抛出原始错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      throw new Error(`获取${symbol}的公司信息失败: ${error?.response?.data?.message || error?.message || '网络错误'}`)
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
      console.error('Failed to fetch market overview:', error)
      // 检查是否是取消错误，如果是则直接抛出原始错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      throw new Error(`获取市场概览失败: ${error?.response?.data?.message || error?.message || '网络错误'}`)
    }
  }
}