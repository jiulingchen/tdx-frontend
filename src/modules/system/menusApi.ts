import { requestWithRetry } from '@/api/http'
import type { SystemMenu } from './types'

const base = '/api/system/menus'

export const systemMenusApi = {
  async tree(): Promise<SystemMenu[]> {
    return requestWithRetry<SystemMenu[]>({
      url: `${base}/tree`,
      method: 'GET'
    })
  },
  async create(payload: Partial<SystemMenu>): Promise<SystemMenu> {
    return requestWithRetry<SystemMenu>({
      url: base,
      method: 'POST',
      data: payload
    })
  },
  async update(id: number, payload: Partial<SystemMenu>): Promise<SystemMenu> {
    return requestWithRetry<SystemMenu>({
      url: `${base}/${id}`,
      method: 'PUT',
      data: payload
    })
  },
  async remove(id: number): Promise<void> {
    await requestWithRetry({
      url: `${base}/${id}`,
      method: 'DELETE'
    })
  }
}








