import { defineStore } from 'pinia'
import { factorApi } from '../api'
import { factorCache } from '../utils/cache'

export interface FactorState {
  list: any[]
  classifications: any
  loading: boolean
  error: string | null
}

export const useFactorStore = defineStore('factor', {
  state: (): FactorState => ({
    list: [],
    classifications: null,
    loading: false,
    error: null
  }),
  actions: {
    async fetchList() {
      this.loading = true
      this.error = null
      const key = { t: 'list' }
      try {
        const cached = factorCache.get<any[]>(key)
        if (cached) {
          this.list = cached
          this.loading = false
          return
        }
        const res = await factorApi.listFactors()
        const data = res.data || []
        this.list = data
        factorCache.set(key, data, 60_000)
      } catch (e: any) {
        this.error = e?.message || 'Failed to fetch factors'
      } finally {
        this.loading = false
      }
    },
    async fetchClassifications() {
      this.loading = true
      this.error = null
      const key = { t: 'classifications' }
      try {
        const cached = factorCache.get<any>(key)
        if (cached) {
          this.classifications = cached
          this.loading = false
          return
        }
        const res = await factorApi.classifications()
        this.classifications = res.data
        factorCache.set(key, res.data, 120_000)
      } catch (e: any) {
        this.error = e?.message || 'Failed to fetch classifications'
      } finally {
        this.loading = false
      }
    },
    clearAll() {
      factorCache.clear()
    }
  }
}) 