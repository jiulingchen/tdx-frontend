import { describe, it, expect, vi, beforeEach } from 'vitest'
import * as axios from 'axios'

vi.mock('axios', async () => {
  const actual: any = await vi.importActual('axios')
  return {
    ...actual,
    default: {
      create: vi.fn(() => ({
        interceptors: {
          request: { use: vi.fn() },
          response: { use: vi.fn() },
        },
        request: vi.fn(),
      }))
    }
  }
})

import http, { requestWithRetry } from '../http'
import { setActivePinia, createPinia } from 'pinia'
import { useConfigStore } from '../../stores/config'
import { useAuthStore } from '../../stores/auth'

describe('http module', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    const created = (axios.default as any).create.mock.results[0].value
    created.request.mockReset()
  })

  it('retries on retryable error and eventually succeeds', async () => {
    const created = (axios.default as any).create.mock.results[0].value
    const req = created.request

    // first two attempts fail with retryable error, third succeeds
    req
      .mockRejectedValueOnce({ retryable: true, response: { status: 503 }, message: 'Service Unavailable' })
      .mockRejectedValueOnce({ retryable: true, response: { status: 503 }, message: 'Service Unavailable' })
      .mockResolvedValueOnce({ data: { ok: true } })

    const res = await requestWithRetry<{ ok: boolean }>({ url: '/ping', method: 'GET' })
    expect(res).toEqual({ ok: true })
    expect(req).toHaveBeenCalledTimes(3)
  })

  it('does not retry on non-retryable error', async () => {
    const created = (axios.default as any).create.mock.results[0].value
    const req = created.request

    req.mockRejectedValueOnce({ retryable: false, response: { status: 400 }, message: 'Bad Request' })

    await expect(requestWithRetry({ url: '/bad', method: 'GET' })).rejects.toBeTruthy()
    expect(req).toHaveBeenCalledTimes(1)
  })
}) 