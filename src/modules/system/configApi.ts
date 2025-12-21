import { requestWithRetry } from '@/api/http'
import type { SystemConfig } from './types'

const base = '/api/system/config'

export const systemConfigApi = {
  async get(): Promise<SystemConfig> {
    return requestWithRetry<SystemConfig>({
      url: base,
      method: 'GET'
    })
  },
  async update(payload: SystemConfig): Promise<void> {
    await requestWithRetry({
      url: base,
      method: 'PUT',
      data: payload
    })
  }
}








