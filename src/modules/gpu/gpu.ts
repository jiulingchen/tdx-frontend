import { defineStore } from 'pinia'
import { gpuApi } from './gpuApi'

export interface GpuState {
  status: any
  devices: any[]
  modes: string[]
  loading: boolean
  error: string | null
}

export const useGpuStore = defineStore('gpu', {
  state: (): GpuState => ({
    status: null,
    devices: [],
    modes: [],
    loading: false,
    error: null
  }),
  actions: {
    async refresh() {
      this.loading = true
      this.error = null
      try {
        const [status, devices, modes] = await Promise.all([
          gpuApi.status(),
          gpuApi.devices(),
          gpuApi.modes()
        ])
        this.status = status.data
        this.devices = devices.data || []
        this.modes = modes.data || []
      } catch (e: any) {
        this.error = e?.message || 'Failed to load GPU info'
      } finally {
        this.loading = false
      }
    },
    async switchMode(mode: string) {
      await gpuApi.switchMode(mode)
      await this.refresh()
    }
  }
})