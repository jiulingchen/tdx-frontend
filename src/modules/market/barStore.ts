// K线数据状态管理
import {defineStore} from 'pinia'
import type { Schemas } from '../../types/generated/api-types'
import {marketApi} from './marketApi'
import {marketCache} from '../../utils/cache'
import {Poller} from '../../utils/realtime'

// 使用API生成的Bar类型
type Bar = Schemas.Bar

export interface BarState {
  // K线数据
  bars: Record<string, Bar[]>
  // 加载状态
  loading: {
    bars: boolean
  }
  // 错误信息
  errors: {
    bars: string | null
  }
}

let barsPoller: Poller | null = null

export const useBarStore = defineStore('bar', {
  state: (): BarState => ({
    bars: {},
    loading: {
      bars: false
    },
    errors: {
      bars: null
    }
  }),

  getters: {
    // 获取指定股票的K线数据
    getBars: (state) => (symbol: string): Bar[] => {
      return state.bars[symbol] || []
    }
  },

  actions: {
    /**
     * 获取历史K线数据
     * 根据开发计划：/api/market/bars - 获取历史K线数据
     */
    async fetchBars(symbol: string, market: 'SH' | 'SZ' = 'SZ', period: string = 'day', limit: number = 200, adjust: 'none' | 'qfq' | 'hfq' = 'none') {
      this.loading.bars = true
      this.errors.bars = null

      try {
        const response = await marketApi.getBars(symbol, market, period, limit, adjust)
        // 修复：从response.data.bars中提取K线数据
        const bars: Bar[] = (response.data && response.data.bars) ? response.data.bars : []
        this.bars[symbol] = bars

        // 清除错误
        this.errors.bars = null
        return {
          ...response.data,
          bars: bars
        }
      } catch (error: any) {
        const errorMessage = error?.message || '获取K线数据失败'
        this.errors.bars = errorMessage
        throw error
      } finally {
        this.loading.bars = false
      }
    },

    /**
     * 获取实时K线数据
     * 根据开发计划：/api/market/realtime-bars - 获取实时K线数据
     */
    async fetchRealtimeBars(symbol: string, market: 'SH' | 'SZ' = 'SZ', period: string = '1m', limit: number = 100, adjust: 'none' | 'qfq' | 'hfq' = 'none') {
      this.loading.bars = true
      this.errors.bars = null

      try {
        const response = await marketApi.getRealtimeBars(symbol, market, period, limit, adjust)
        // 修复：从response.data.bars中提取K线数据
        const bars: Bar[] = (response.data && response.data.bars) ? response.data.bars : []
        this.bars[symbol] = bars

        // 清除错误
        this.errors.bars = null
        return {
          ...response.data,
          bars: bars
        }
      } catch (error: any) {
        const errorMessage = error?.message || '获取实时K线数据失败'
        this.errors.bars = errorMessage
        throw error
      } finally {
        this.loading.bars = false
      }
    },

    startPollingRealtimeBars(symbol: string, market: 'SH' | 'SZ' = 'SZ', period: string = '1m', limit: number = 100, adjust: 'none' | 'qfq' | 'hfq' = 'none', intervalMs = 5000) {
      if (barsPoller) barsPoller.dispose()
      barsPoller = new Poller(
        async () => {
          try {
            await this.fetchRealtimeBars(symbol, market, period, limit, adjust)
            this.errors.bars = null
          } catch (error: any) {
            this.errors.bars = error?.message || '轮询获取实时K线失败'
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
      barsPoller.start()
    },

    stopPollingRealtimeBars() {
      barsPoller?.dispose()
      barsPoller = null
    },

    /**
     * 获取多市场OHLCV数据
     * 根据开发计划：/api/multi-market/api/multi-market/ohlcv - 多市场OHLCV数据
     */
    async fetchMultiMarketOhlcv(symbol: string, limit: number = 200) {
      this.loading.bars = true
      this.errors.bars = null

      try {
        const response = await marketApi.getMultiMarketOhlcv(symbol, limit)
        const result = response.data || []

        // 清除错误
        this.errors.bars = null
        return result
      } catch (error: any) {
        const errorMessage = error?.message || '获取多市场K线数据失败'
        this.errors.bars = errorMessage
        throw error
      } finally {
        this.loading.bars = false
      }
    },

    startPollingBars(symbol: string, market: 'SH' | 'SZ' = 'SZ', period: string = 'day', limit: number = 200, intervalMs = 10000) {
      if (barsPoller) barsPoller.dispose()
      barsPoller = new Poller(
        async () => {
          try {
            await this.fetchBars(symbol, market, period, limit)
            // 成功获取数据，清除错误状态
            this.errors.bars = null
          } catch (error: any) {
            // 设置错误信息，但不中断轮询
            this.errors.bars = error?.message || '轮询获取K线数据失败'
            // 对于超时错误，增加重试间隔
            if (error?.message?.includes('timeout')) {
            }
          }
        },
        {
          intervalMs,
          jitterMs: 1000,
          runOnStart: true,
          maxRetries: 3,
          retryDelay: 3000
        }
      )
      barsPoller.start()
    },

    stopPollingBars() {
      barsPoller?.dispose()
      barsPoller = null
    },

    // 缓存管理
    invalidateSymbol(symbol: string) {
      delete this.bars[symbol]

      // 清除缓存
      marketCache.delete({ t: 'bars', symbol })
    },

    clearAll() {
      this.bars = {}
      this.errors = {
        bars: null
      }

      // 清除缓存
      marketCache.clear()
    },

    // 错误管理
    clearError() {
      this.errors.bars = null
    }
  }
})