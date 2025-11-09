import {defineStore} from 'pinia'
import type { IToolboxApi } from './types/toolboxApi.interface'
import { createToolboxApiAdapter } from './services/toolboxApiAdapter'

// 使用适配器创建 API 实例，实现解耦
const toolboxApi: IToolboxApi = createToolboxApiAdapter()

export interface ToolboxState {
  health: any
  loading: boolean
  error: string | null
}

export const useToolboxStore = defineStore('toolbox', {
  state: (): ToolboxState => ({
    health: null,
    loading: false,
    error: null
  }),
  actions: {
    async fetchHealth() {
      this.loading = true
      this.error = null
      try {
        const res = await toolboxApi.health()
        this.health = res.data
      } catch (e: any) {
        this.error = e?.message || 'Failed to fetch health'
      } finally {
        this.loading = false
      }
    }
  }
})