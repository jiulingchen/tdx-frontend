import { defineStore } from 'pinia'
import { portfolioApi } from './portfolioApi'

export interface PortfolioState {
  methods: string[]
  optimizing: boolean
  result: any
  error: string | null
}

export const usePortfolioStore = defineStore('portfolio', {
  state: (): PortfolioState => ({
    methods: [],
    optimizing: false,
    result: null,
    error: null
  }),
  actions: {
    async fetchMethods() {
      try {
        const [rp, fps] = await Promise.all([
          portfolioApi.getRiskParityMethods(),
          portfolioApi.getFactorPortfolioMethods()
        ])
        this.methods = [
          ...(rp.data?.methods || []),
          ...(fps.data?.methods || [])
        ]
      } catch (e: any) {
        this.error = e?.message || 'Failed to fetch methods'
      }
    },
    async optimizeRiskParity(body: Record<string, any>) {
      this.optimizing = true
      try {
        const res = await portfolioApi.optimizeRiskParity(body)
        this.result = res.data
      } catch (e: any) {
        this.error = e?.message || 'Optimize failed'
      } finally {
        this.optimizing = false
      }
    }
  }
})