import http, { requestWithRetry } from '@/api/http'
import type { PageParams, PageResult, SystemUser, UserStatus } from './types'

const base = '/api/system/users'

export const systemUsersApi = {
  async list(params: PageParams = {}): Promise<PageResult<SystemUser>> {
    return requestWithRetry<PageResult<SystemUser>>({
      url: base,
      method: 'GET',
      params
    })
  },
  async create(payload: Partial<SystemUser>): Promise<SystemUser> {
    return requestWithRetry<SystemUser>({
      url: base,
      method: 'POST',
      data: payload
    })
  },
  async update(id: number, payload: Partial<SystemUser>): Promise<SystemUser> {
    return requestWithRetry<SystemUser>({
      url: `${base}/${id}`,
      method: 'PUT',
      data: payload
    })
  },
  async updateStatus(id: number, status: UserStatus): Promise<void> {
    await requestWithRetry({
      url: `${base}/${id}/status`,
      method: 'PATCH',
      data: { status }
    })
  },
  async remove(id: number): Promise<void> {
    await requestWithRetry({
      url: `${base}/${id}`,
      method: 'DELETE'
    })
  }
}








