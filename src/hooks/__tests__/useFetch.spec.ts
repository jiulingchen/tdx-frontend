import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useFetch } from '../useFetch'

const mockJson = { ok: true }

describe('useFetch', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('fetches data successfully', async () => {
    // mock fetch
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, text: () => Promise.resolve(JSON.stringify(mockJson)) })
    // @ts-ignore
    global.fetch = fetchMock

    const { data, error, loading, execute } = useFetch('/api/ping')
    expect(loading.value).toBe(false)

    const res = await execute()
    expect(res).toEqual(mockJson)
    expect(error.value).toBeNull()
    expect(data.value).toEqual(mockJson)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
}) 