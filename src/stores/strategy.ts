import { defineStore } from 'pinia'
import { strategyApi } from '../api'

export interface StrategyState {
  models: any[]
  detail: any
  running: boolean
  lastResult: any
  error: string | null
}

export const useStrategyStore = defineStore('strategy', {
  state: (): StrategyState => ({
    models: [],
    detail: null,
    running: false,
    lastResult: null,
    error: null
  }),
  actions: {
    async fetchModels() {
      try {
        const res = await strategyApi.listModels()
        this.models = res.data || []
      } catch (e: any) {
        this.error = e?.message || 'Failed to fetch models'
      }
    },
    async fetchModelsDetail() {
      try {
        const res = await strategyApi.modelsDetail()
        this.detail = res.data
      } catch (e: any) {
        this.error = e?.message || 'Failed to fetch model details'
      }
    },
    async run(payload: Record<string, any>) {
      this.running = true
      this.error = null
      try {
        const res = await strategyApi.run(payload)
        this.lastResult = res.data
      } catch (e: any) {
        this.error = e?.message || 'Failed to run strategy'
      } finally {
        this.running = false
      }
    }
  }
}) 