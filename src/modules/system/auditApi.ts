import { requestWithRetry } from '@/api/http'
import type { PageParams, PageResult, SystemAuditLog } from './types'

const base = '/api/system/audit-logs'

export const systemAuditApi = {
  async list(params: PageParams = {}): Promise<PageResult<SystemAuditLog>> {
    return requestWithRetry<PageResult<SystemAuditLog>>({
      url: base,
      method: 'GET',
      params
    })
  }
}








