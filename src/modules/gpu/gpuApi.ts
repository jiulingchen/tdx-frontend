import http from '../../api/http'

export const gpuApi = {
  status() {
    return http.get(`/api/gpu-accelerator/gpu-accelerator/status`)
  },
  devices() {
    return http.get(`/api/gpu-accelerator/gpu-accelerator/devices`)
  },
  modes() {
    return http.get(`/api/gpu-accelerator/gpu-accelerator/modes`)
  },
  switchMode(mode: string) {
    return http.post(`/api/gpu-accelerator/gpu-accelerator/switch-mode`, mode)
  }
}

export type GpuApi = typeof gpuApi 