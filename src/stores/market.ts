import { defineStore } from 'pinia'
import { marketApi, type Quote, type Bar, type StockItem, type PaginatedResponse } from '../api/market'
import { marketCache } from '../utils/cache'
import { Poller } from '../utils/realtime'
import http, { requestWithRetry } from '../api/http'

export interface MarketState {
  // 实时行情数据
  quotes: Record<string, Quote>
  // K线数据
  bars: Record<string, Bar[]>
  // 股票列表
  stockList: StockItem[]
  stockListPaged: PaginatedResponse<StockItem>
  // 分时数据
  timeSharing: Record<string, any[]>
  // 公司信息
  companyProfiles: Record<string, any>
  // 加载状态
  loading: {
    quote: boolean
    bars: boolean
    stockList: boolean
    timeSharing: boolean
    companyProfile: boolean
  }
  // 错误信息
  errors: {
    quote: string | null
    bars: string | null
    stockList: string | null
    timeSharing: string | null
    companyProfile: string | null
  }
}

let quotePoller: Poller | null = null
let barsPoller: Poller | null = null
let timeSharingPoller: Poller | null = null

export const useMarketStore = defineStore('market', {
  state: (): MarketState => ({
    quotes: {},
    bars: {},
    stockList: [],
    stockListPaged: { data: [], total: 0, page: 1, size: 100, pages: 0 },
    timeSharing: {},
    companyProfiles: {},
    loading: {
      quote: false,
      bars: false,
      stockList: false,
      timeSharing: false,
      companyProfile: false
    },
    errors: {
      quote: null,
      bars: null,
      stockList: null,
      timeSharing: null,
      companyProfile: null
    }
  }),

  getters: {
    // 获取指定股票的实时报价
    getQuote: (state) => (symbol: string): Quote | null => {
      return state.quotes[symbol] || null
    },

    // 获取指定股票的K线数据
    getBars: (state) => (symbol: string): Bar[] => {
      return state.bars[symbol] || []
    },

    // 获取指定股票的分时数据
    getTimeSharing: (state) => (symbol: string): any[] => {
      return state.timeSharing[symbol] || []
    },

    // 获取指定公司的基本信息
    getCompanyProfile: (state) => (symbol: string): any => {
      return state.companyProfiles[symbol] || null
    },

    // 检查是否有加载状态
    hasLoading: (state): boolean => {
      return Object.values(state.loading).some(loading => loading)
    },

    // 检查是否有错误
    hasErrors: (state): boolean => {
      return Object.values(state.errors).some(error => error !== null)
    },

    // 获取所有错误信息
    getAllErrors: (state): string[] => {
      return Object.values(state.errors).filter(error => error !== null) as string[]
    }
  },

  actions: {
    /**
     * 获取单只标的实时报价
     * 根据开发计划：/api/market/quote - 获取单只标的实时报价
     */
    async fetchQuote(symbol: string, market: 'SH' | 'SZ' = 'SZ') {
      this.loading.quote = true
      this.errors.quote = null
      
      try {
        const quote = await marketApi.getQuote(symbol, market)
        this.quotes[symbol] = quote
        
        // 清除错误
        this.errors.quote = null
        return quote
      } catch (error: any) {
        const errorMessage = error?.message || '获取实时报价失败'
        this.errors.quote = errorMessage
        console.error('Failed to fetch quote:', error)
        throw error
      } finally {
        this.loading.quote = false
      }
    },

    /**
     * 获取历史K线数据
     * 根据开发计划：/api/market/bars - 获取历史K线数据
     */
    async fetchBars(symbol: string, market: 'SH' | 'SZ' = 'SZ', period: string = 'day', limit: number = 200, adjust: 'none'|'qfq'|'hfq' = 'none') {
      this.loading.bars = true
      this.errors.bars = null
      
      try {
        const bars = await marketApi.getBars(symbol, market, period, limit, adjust)
        this.bars[symbol] = bars
        
        // 清除错误
        this.errors.bars = null
        return bars
      } catch (error: any) {
        const errorMessage = error?.message || '获取K线数据失败'
        this.errors.bars = errorMessage
        console.error('Failed to fetch bars:', error)
        throw error
      } finally {
        this.loading.bars = false
      }
    },

    /**
     * 获取实时K线数据
     * 根据开发计划：/api/market/realtime-bars - 获取实时K线数据
     */
    async fetchRealtimeBars(symbol: string, market: 'SH' | 'SZ' = 'SZ', period: string = '1m', limit: number = 100, adjust: 'none'|'qfq'|'hfq' = 'none') {
      this.loading.bars = true
      this.errors.bars = null
      
      try {
        const bars = await marketApi.getRealtimeBars(symbol, market, period, limit, adjust)
        this.bars[symbol] = bars
        
        // 清除错误
        this.errors.bars = null
        return bars
      } catch (error: any) {
        const errorMessage = error?.message || '获取实时K线数据失败'
        this.errors.bars = errorMessage
        console.error('Failed to fetch realtime bars:', error)
        throw error
      } finally {
        this.loading.bars = false
      }
    },

    startPollingRealtimeBars(symbol: string, market: 'SH' | 'SZ' = 'SZ', period: string = '1m', limit: number = 100, adjust: 'none'|'qfq'|'hfq' = 'none', intervalMs = 5000) {
      if (barsPoller) barsPoller.dispose()
      barsPoller = new Poller(async () => {
        try {
          await this.fetchRealtimeBars(symbol, market, period, limit, adjust)
          this.errors.bars = null
        } catch (error: any) {
          console.error('Realtime bars polling error:', error)
          this.errors.bars = error?.message || '轮询获取实时K线失败'
        }
      }, {
        intervalMs,
        jitterMs: 500,
        runOnStart: true,
        maxRetries: 3,
        retryDelay: 2000
      })
      barsPoller.start()
    },

    stopPollingRealtimeBars() {
      barsPoller?.dispose()
      barsPoller = null
    },

    /**
     * 获取股票列表
     * API: /api/market/list
     * 功能: 股票代码、名称、市场分类
     * 参数: market, limit (可选)
     * 返回: 股票列表
     */
    async fetchStockList(market?: 'SH' | 'SZ', limit?: number): Promise<{market: string, count: number, items: StockItem[]}> {
      const key = `stock-list:${market || 'all'}:${limit || 'all'}`
      const hit = marketCache.get<{market: string, count: number, items: StockItem[]}>(key)
      if (hit) return hit
      
      try {
        const params: any = {}
        if (market) params.market = market
        if (limit) params.limit = limit
        
        const res = await requestWithRetry<{market: string, count: number, items: StockItem[]}>(
          {
            url: '/api/market/list',
            method: 'GET',
            params
          }
        )
        
        // 缓存5分钟
        marketCache.set(key, res, 300000)
        return res
      } catch (error: any) {
        const errorMessage = error?.message || '获取股票列表失败'
        this.errors.stockList = errorMessage
        console.error('Failed to fetch stock list:', error)
        throw error
      }
    },

    /**
     * 获取分页股票列表
     * API: /api/market/list-paged
     * 功能: 支持分页的股票列表
     * 参数: market, page, size, sort_by
     * 返回: 分页结果 + 总数
     */
    async fetchStockListPaged(market?: 'SH' | 'SZ', page: number = 1, size: number = 100, sortBy?: string): Promise<PaginatedResponse<StockItem>> {
      const key = `stock-list-paged:${market || 'all'}:${page}:${size}:${sortBy || 'default'}`
      const hit = marketCache.get<PaginatedResponse<StockItem>>(key)
      if (hit) return hit
      
      try {
        const result = await marketApi.getStockListPaged(market, page, size, sortBy)
        marketCache.set(key, result, 300000)
        return result
      } catch (error: any) {
        const errorMessage = error?.message || '获取分页股票列表失败'
        this.errors.stockList = errorMessage
        console.error('Failed to fetch stock list paged:', error)
        throw error
      } finally {
        this.loading.stockList = false
      }
    },

    /**
     * 获取公司基本信息
     * 根据开发计划：/api/market/company-profile - 获取公司基本信息
     */
    async fetchCompanyProfile(symbol: string, market: 'SH' | 'SZ' = 'SZ') {
      this.loading.companyProfile = true
      this.errors.companyProfile = null
      
      try {
        const profile = await requestWithRetry<any>({
          url: '/api/market/company-profile',
          method: 'GET',
          params: { symbol, market }
        })
        
        this.companyProfiles[symbol] = profile
        
        // 清除错误
        this.errors.companyProfile = null
        return profile
      } catch (error: any) {
        const errorMessage = error?.message || '获取公司信息失败'
        this.errors.companyProfile = errorMessage
        console.error('Failed to fetch company profile:', error)
        throw error
      } finally {
        this.loading.companyProfile = false
      }
    },

    /**
     * 获取分时数据
     * 根据开发计划：/api/market/time-sharing - 获取分时数据
     */
    async fetchTimeSharing(symbol: string, market: 'SH' | 'SZ' = 'SZ') {
      this.loading.timeSharing = true
      this.errors.timeSharing = null
      
      try {
        const res = await requestWithRetry<{ data: any }>({
          url: '/api/market/time-sharing',
          method: 'GET',
          params: { symbol, market }
        })
        
        this.timeSharing[symbol] = res.data
        
        // 清除错误
        this.errors.timeSharing = null
        return res.data
      } catch (error: any) {
        const errorMessage = error?.message || '获取分时数据失败'
        this.errors.timeSharing = errorMessage
        console.error('Failed to fetch time sharing:', error)
        throw error
      } finally {
        this.loading.timeSharing = false
      }
    },

    /**
     * 获取多市场OHLCV数据
     * 根据开发计划：/api/multi-market/api/multi-market/ohlcv - 多市场OHLCV数据
     */
    async fetchMultiMarketOhlcv(symbol: string, limit: number = 200) {
      this.loading.bars = true
      this.errors.bars = null
      
      try {
        const result = await marketApi.getMultiMarketOhlcv(symbol, limit)
        
        // 清除错误
        this.errors.bars = null
        return result
      } catch (error: any) {
        const errorMessage = error?.message || '获取多市场K线数据失败'
        this.errors.bars = errorMessage
        console.error('Failed to fetch multi-market OHLCV:', error)
        throw error
      } finally {
        this.loading.bars = false
      }
    },

    // 轮询相关方法
    startPollingQuote(symbol: string, market: 'SH' | 'SZ' = 'SZ', intervalMs = 5000) {
      if (quotePoller) quotePoller.dispose()
      quotePoller = new Poller(async () => {
        try {
          await this.fetchQuote(symbol, market)
          // 成功获取数据，清除错误状态
          this.errors.quote = null
        } catch (error: any) {
          console.error('Quote polling error:', error)
          // 设置错误信息，但不中断轮询
          this.errors.quote = error?.message || '轮询获取报价失败'
          // 对于超时错误，增加重试间隔
          if (error?.message?.includes('timeout')) {
            console.warn(`Quote polling timeout for ${symbol}, will retry with longer interval`)
          }
        }
      }, { 
        intervalMs, 
        jitterMs: 500, 
        runOnStart: true,
        maxRetries: 3,
        retryDelay: 2000
      })
      quotePoller.start()
    },
    
    stopPollingQuote() {
      quotePoller?.dispose()
      quotePoller = null
    },
    
    startPollingBars(symbol: string, market: 'SH' | 'SZ' = 'SZ', period: string = 'day', limit: number = 200, intervalMs = 10000) {
      if (barsPoller) barsPoller.dispose()
      barsPoller = new Poller(async () => {
        try {
          await this.fetchBars(symbol, market, period, limit)
          // 成功获取数据，清除错误状态
          this.errors.bars = null
        } catch (error: any) {
          console.error('Bars polling error:', error)
          // 设置错误信息，但不中断轮询
          this.errors.bars = error?.message || '轮询获取K线数据失败'
          // 对于超时错误，增加重试间隔
          if (error?.message?.includes('timeout')) {
            console.warn(`Bars polling timeout for ${symbol}, will retry with longer interval`)
          }
        }
      }, { 
        intervalMs, 
        jitterMs: 1000, 
        runOnStart: true,
        maxRetries: 3,
        retryDelay: 3000
      })
      barsPoller.start()
    },
    
    stopPollingBars() {
      barsPoller?.dispose()
      barsPoller = null
    },

    startPollingTimeSharing(symbol: string, market: 'SH' | 'SZ' = 'SZ', intervalMs = 5000) {
      if (timeSharingPoller) timeSharingPoller.dispose()
      timeSharingPoller = new Poller(async () => {
        try {
          await this.fetchTimeSharing(symbol, market)
          // 成功获取数据，清除错误状态
          this.errors.timeSharing = null
        } catch (error: any) {
          console.error('Time sharing polling error:', error)
          // 设置错误信息，但不中断轮询
          this.errors.timeSharing = error?.message || '轮询获取分时数据失败'
          // 对于超时错误，增加重试间隔
          if (error?.message?.includes('timeout')) {
            console.warn(`Time sharing polling timeout for ${symbol}, will retry with longer interval`)
          }
        }
      }, { 
        intervalMs, 
        jitterMs: 500, 
        runOnStart: true,
        maxRetries: 3,
        retryDelay: 2000
      })
      timeSharingPoller.start()
    },
    
    stopPollingTimeSharing() {
      timeSharingPoller?.dispose()
      timeSharingPoller = null
    },

    // 缓存管理
    invalidateSymbol(symbol: string) {
      delete this.quotes[symbol]
      delete this.bars[symbol]
      delete this.timeSharing[symbol]
      delete this.companyProfiles[symbol]
      
      // 清除缓存
      marketCache.delete({ t: 'quote', symbol })
      marketCache.delete({ t: 'bars', symbol })
      marketCache.delete({ t: 'time-sharing', symbol })
      marketCache.delete({ t: 'company-profile', symbol })
    },
    
    clearAll() {
      this.quotes = {}
      this.bars = {}
      this.stockList = []
      this.stockListPaged = { data: [], total: 0, page: 1, size: 100, pages: 0 }
      this.timeSharing = {}
      this.companyProfiles = {}
      this.errors = {
        quote: null,
        bars: null,
        stockList: null,
        timeSharing: null,
        companyProfile: null
      }
      
      // 清除缓存
      marketCache.clear()
    },

    // 错误管理
    clearError(type: keyof MarketState['errors']) {
      this.errors[type] = null
    },

    clearAllErrors() {
      this.errors = {
        quote: null,
        bars: null,
        stockList: null,
        timeSharing: null,
        companyProfile: null
      }
    }
  }
})
