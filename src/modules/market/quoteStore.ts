// 实时报价状态管理
import {defineStore} from 'pinia'
import {marketApi} from './marketApi'
import {marketWsApi} from './marketWsApi'
import type { Schemas } from '@/types/generated/api-types'
import {marketCache} from '@/utils/cache'
import {Poller} from '@/utils/realtime'

// 使用API生成的类型
type Quote = Schemas.Quote

// 定义股票项接口（与market.ts中的StockItem接口保持一致）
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

export interface QuoteState {
  // 实时行情数据
  quotes: Record<string, Quote>
  // 股票列表
  stockList: StockItem[]
  // 加载状态 - 为每个标的维护独立的状态
  loading: Record<string, boolean>
  // 错误信息 - 为每个标的维护独立的错误信息
  errors: Record<string, string | null>
  // WebSocket连接状态
  wsConnected: boolean
}

let quotePoller: Poller | null = null

export const useQuoteStore = defineStore('quote', {
  state: (): QuoteState => ({
    quotes: {},
    stockList: [],
    loading: {},
    errors: {},
    wsConnected: false
  }),

  getters: {
    // 获取指定股票的实时报价
    getQuote: (state) => (symbol: string, market: 'SH' | 'SZ' = 'SZ'): Quote | null => {
      const key = `${symbol}:${market}`;
      return state.quotes[key] || null
    }
  },

  actions: {
    /**
     * 获取单只标的实时报价（HTTP方式）
     * 根据开发计划：/api/stock/quote - 获取单只标的实时报价
     */
    async fetchQuote(symbol: string, market: 'SH' | 'SZ' = 'SZ') {
      const key = `${symbol}:${market}`;
      this.loading[key] = true
      this.errors[key] = null

      try {
        // 开始获取数据
        const response = await marketApi.getQuote(symbol, market)
        // API响应 - 适配字段格式（后端返回 last_price，前端使用 last）
        const rawQuote = response.data
        const quote: Quote = {
          ...rawQuote,
          // 字段映射：后端返回 last_price，前端使用 last
          last: rawQuote.last_price || rawQuote.lastPrice || rawQuote.last || 0,
          // 确保 pre_close 字段存在
          pre_close: rawQuote.pre_close || rawQuote.preClose || rawQuote.prevClose || 0,
          // 确保其他字段也存在
          open: rawQuote.open || rawQuote.open_price || 0,
          high: rawQuote.high || rawQuote.high_price || 0,
          low: rawQuote.low || rawQuote.low_price || 0,
          volume: rawQuote.volume || 0,
          amount: rawQuote.amount || 0,
          timestamp: rawQuote.timestamp || new Date().toISOString()
        }
        // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
        if (this.quotes[key]) {
          Object.assign(this.quotes[key], quote)
        } else {
          this.quotes[key] = quote
        }
        // 数据存储到store

        // 清除错误
        this.errors[key] = null
        return quote
      } catch (error: any) {
        // 获取数据失败
        // 检查是否是取消错误，如果是则检查是否有缓存数据可以返回
        if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
          // 对于取消的请求，检查是否有缓存可以返回
          const cachedQuote = this.quotes[key];
          if (cachedQuote) {
            // 返回缓存数据
            return cachedQuote;
          }
          // 如果没有缓存数据，重新抛出错误
          throw error
        }

        const errorMessage = error?.message || '获取实时报价失败'
        this.errors[key] = errorMessage
        throw error
      } finally {
        this.loading[key] = false
      }
    },

    /**
     * 订阅单只标的实时报价（WebSocket方式）
     */
    subscribeQuote(symbol: string, market: 'SH' | 'SZ' = 'SZ') {
      const key = `${symbol}:${market}`;
      
      // 如果已经订阅，直接返回
      if (this.wsConnected) {
        return;
      }
      
      try {
        marketWsApi.subscribeQuote(symbol, market, {
          onQuoteUpdate: (quote: Quote) => {
            // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
            if (this.quotes[key]) {
              Object.assign(this.quotes[key], quote)
            } else {
              this.quotes[key] = quote
            }
            this.errors[key] = null;
          },
          onOpen: () => {
            this.wsConnected = true;
            this.errors[key] = null;
          },
          onClose: () => {
            this.wsConnected = false;
          },
          onError: (error: Error) => {
            this.errors[key] = error.message || 'WebSocket连接错误';
            this.wsConnected = false;
          }
        });
      } catch (error: any) {
        this.errors[key] = error?.message || '订阅实时报价失败';
        this.wsConnected = false;
      }
    },

    /**
     * 取消订阅实时报价
     */
    unsubscribeQuote() {
      marketWsApi.unsubscribeQuote();
      this.wsConnected = false;
    },

    /**
     * 获取股票列表
     * API: /api/stock/list
     * 功能: 股票代码、名称、市场分类
     * 参数: market, limit (可选)
     * 返回: 股票列表
     */
    async fetchStockList(market?: 'SZ' | 'SH', limit?: number): Promise<{ market: string; count: number; items: StockItem[] }> {
      try {
        const response = await marketApi.getStockList(market, limit)
        const result = response.data || { market: market || 'SZ', count: 0, items: [] }
        // 更新store中的stockList
        this.stockList = result.items || []
        return result
      } catch (error: any) {
        // 忽略所有错误，包括取消错误，这是正常现象
        // 返回空的结果而不是抛出错误
        return {
          market: market || 'SZ',  // 确保始终返回字符串
          count: 0,
          items: []
        }
      }
    },

    // 轮询相关方法
    startPollingQuote(symbol: string, market: 'SZ' | 'SH' = 'SH', intervalMs = 5000) {
      if (quotePoller) quotePoller.dispose()
      quotePoller = new Poller(
        async () => {
          try {
            await this.fetchQuote(symbol, market)
            // 成功获取数据，清除错误状态
            this.errors[`${symbol}:${market}`] = null
          } catch (error: any) {
            // 检查是否是取消错误，如果是则不设置错误状态
            if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
              return
            }

            // 设置错误信息，但不中断轮询
            this.errors[`${symbol}:${market}`] = error?.message || '轮询获取报价失败'
            // 对于超时错误，增加重试间隔
            if (error?.message?.includes('timeout')) {
            }
          }
        },
        {
          intervalMs,
          jitterMs: 500,
          runOnStart: true,
          maxRetries: 3,
          retryDelay: 2000
        }
      )
      quotePoller.start()
    },

    // 缓存管理
    invalidateSymbol(symbol: string, market: 'SH' | 'SZ' = 'SZ') {
      const key = `${symbol}:${market}`;
      delete this.quotes[key]

      // 清除缓存
      marketCache.delete({ t: 'quote', symbol, market })
    },

    clearAll() {
      this.quotes = {}
      this.stockList = []
      this.loading = {}
      this.errors = {}
      this.wsConnected = false

      // 清除缓存
      marketCache.clear()
    },

    // 错误管理
    clearError(symbol: string, market: 'SH' | 'SZ' = 'SZ') {
      const key = `${symbol}:${market}`;
      this.errors[key] = null
    }
  }
})