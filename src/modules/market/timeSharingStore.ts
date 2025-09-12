// 分时数据状态管理
import { defineStore } from 'pinia'
import { requestWithRetry } from '../../api'
import { marketCache } from '../../utils/cache'
import { Poller } from '../../utils/realtime'

export interface TimeSharingState {
  // 分时数据
  timeSharing: Record<string, any[]>
  // 加载状态
  loading: {
    timeSharing: boolean
  }
  // 错误信息
  errors: {
    timeSharing: string | null
  }
}

let timeSharingPoller: Poller | null = null

export const useTimeSharingStore = defineStore('timeSharing', {
  state: (): TimeSharingState => ({
    timeSharing: {},
    loading: {
      timeSharing: false
    },
    errors: {
      timeSharing: null
    }
  }),

  getters: {
    // 获取指定股票的分时数据
    getTimeSharing: (state) => (symbol: string): any[] => {
      return state.timeSharing[symbol] || []
    }
  },

  actions: {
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
        // console.error('Failed to fetch time sharing:', error)
        throw error
      } finally {
        this.loading.timeSharing = false
      }
    },

    startPollingTimeSharing(symbol: string, market: 'SH' | 'SZ' = 'SZ', intervalMs = 5000) {
      if (timeSharingPoller) timeSharingPoller.dispose()
      timeSharingPoller = new Poller(
        async () => {
          try {
            await this.fetchTimeSharing(symbol, market)
            // 成功获取数据，清除错误状态
            this.errors.timeSharing = null
          } catch (error: any) {
            // console.error('Time sharing polling error:', error)
            // 设置错误信息，但不中断轮询
            this.errors.timeSharing = error?.message || '轮询获取分时数据失败'
            // 对于超时错误，增加重试间隔
            if (error?.message?.includes('timeout')) {
              // console.warn(`Time sharing polling timeout for ${symbol}, will retry with longer interval`)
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
      timeSharingPoller.start()
    },

    stopPollingTimeSharing() {
      timeSharingPoller?.dispose()
      timeSharingPoller = null
    },

    // 缓存管理
    invalidateSymbol(symbol: string) {
      delete this.timeSharing[symbol]

      // 清除缓存
      marketCache.delete({ t: 'time-sharing', symbol })
    },

    clearAll() {
      this.timeSharing = {}
      this.errors = {
        timeSharing: null
      }

      // 清除缓存
      marketCache.clear()
    },

    // 错误管理
    clearError() {
      this.errors.timeSharing = null
    }
  }
})