import { defineStore } from 'pinia'
import { monitorApi } from './monitorApi'

export interface MonitorState {
  metrics: any
  cacheStats: any
  errors: any[]
  loading: boolean
  error: string | null
}

export const useMonitorStore = defineStore('monitor', {
  state: (): MonitorState => ({
    metrics: null,
    cacheStats: null,
    errors: [],
    loading: false,
    error: null
  }),
  actions: {
    async refresh() {
      this.loading = true
      this.error = null
      try {
        const [metrics, cacheStats, recent] = await Promise.all([
          monitorApi.getMetrics(),
          monitorApi.getCacheStats(),
          monitorApi.getRecentErrors(10)
        ])
        this.metrics = metrics.data
        this.cacheStats = cacheStats.data
        this.errors = recent.data?.items || recent.data || []
      } catch (e: any) {
        this.error = e?.message || 'Failed to load monitor data'
      } finally {
        this.loading = false
      }
    },
    async clearCache() {
      await monitorApi.clearCache()
      await this.refresh()
    }
  }
})