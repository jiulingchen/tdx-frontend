import { requestWithRetry } from '@/api/http'
import type { PageParams, PageResult, SystemPermission } from './types'

const base = '/api/system/permissions'

export const systemPermissionsApi = {
  async list(params: PageParams = {}): Promise<PageResult<SystemPermission>> {
    return requestWithRetry<PageResult<SystemPermission>>({
      url: base,
      method: 'GET',
      params
    })
  },
  async create(payload: Partial<SystemPermission>): Promise<SystemPermission> {
    return requestWithRetry<SystemPermission>({
      url: base,
      method: 'POST',
      data: payload
    })
  },
  async update(id: number, payload: Partial<SystemPermission>): Promise<SystemPermission> {
    return requestWithRetry<SystemPermission>({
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








