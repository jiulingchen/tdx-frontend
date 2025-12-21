import { requestWithRetry } from '@/api/http'
import type { PageParams, PageResult, SystemRole } from './types'

const base = '/api/system/roles'

export const systemRolesApi = {
  async list(params: PageParams = {}): Promise<PageResult<SystemRole>> {
    return requestWithRetry<PageResult<SystemRole>>({
      url: base,
      method: 'GET',
      params
    })
  },
  async create(payload: Partial<SystemRole>): Promise<SystemRole> {
    return requestWithRetry<SystemRole>({
      url: base,
      method: 'POST',
      data: payload
    })
  },
  async update(id: number, payload: Partial<SystemRole>): Promise<SystemRole> {
    return requestWithRetry<SystemRole>({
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








