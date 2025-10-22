// 股票列表状态管理
import {defineStore} from 'pinia'
import {marketApi} from './marketApi'
import {marketCache} from '../../utils/cache'
import {requestWithRetry} from '../../api'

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

// 定义分页响应接口（与types/api.ts中的PaginatedResponse保持一致）
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  size: number
  pages: number
}

export interface StockListState {
  // 股票列表
  stockList: StockItem[]
  stockListPaged: PaginatedResponse<StockItem>
  // 加载状态
  loading: {
    stockList: boolean
  }
  // 错误信息
  errors: {
    stockList: string | null
  }
}

export const useStockListStore = defineStore('stockList', {
  state: (): StockListState => ({
    stockList: [],
    stockListPaged: { items: [], total: 0, page: 1, size: 100, pages: 0 },
    loading: {
      stockList: false
    },
    errors: {
      stockList: null
    }
  }),

  getters: {},

  actions: {
    /**
     * 获取股票列表
     * API: /api/market/list
     * 功能: 股票代码、名称、市场分类
     * 参数: market, limit (可选)
     * 返回: 股票列表
     */
    async fetchStockList(market?: 'SH' | 'SZ', limit?: number): Promise<{ market: string; count: number; items: StockItem[] }> {
      const key = `stock-list:${market || 'all'}:${limit || 'all'}`
      const hit = marketCache.get<{ market: string; count: number; items: StockItem[] }>(key)
      if (hit) return hit

      try {
        const params: any = {}
        if (market) params.market = market
        if (limit) params.limit = limit

        const res = await requestWithRetry<{ market: string; count: number; items: StockItem[] }>({
          url: '/api/market/list',
          method: 'GET',
          params
        })

        // 缓存5分钟
        marketCache.set(key, res, 300000)
        return res
      } catch (error: any) {
        const errorMessage = error?.message || '获取股票列表失败'
        this.errors.stockList = errorMessage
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
      if (hit) {
        return hit
      }

      try {
        const response = await marketApi.getStockListPaged(market, page, size, sortBy)
        const result: PaginatedResponse<StockItem> = response.data || { items: [], total: 0, page: page, size: size, pages: 0 }
        marketCache.set(key, result, 300000)
        return result
      } catch (error: any) {
        const errorMessage = error?.message || '获取分页股票列表失败'
        this.errors.stockList = errorMessage

        // 返回默认的分页结果，避免前端出错
        return {
          items: [],
          total: 0,
          page: page,
          size: size,
          pages: 0
        }
      } finally {
        this.loading.stockList = false
      }
    },

    // 缓存管理
    clearAll() {
      this.stockList = []
      this.stockListPaged = { items: [], total: 0, page: 1, size: 100, pages: 0 }
      this.errors = {
        stockList: null
      }

      // 清除缓存
      marketCache.clear()
    },

    // 错误管理
    clearError() {
      this.errors.stockList = null
    }
  }
})