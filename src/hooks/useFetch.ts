import { ref, shallowRef } from 'vue'

export interface UseFetchOptions<TReq = any, TRes = any> {
  immediate?: boolean
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  headers?: Record<string, string>
  body?: TReq | null
  query?: Record<string, string | number | boolean | undefined>
  baseURL?: string
}

export function useFetch<TRes = any, TReq = any>(url: string, options: UseFetchOptions<TReq, TRes> = {}) {
  const loading = ref(false)
  const data = shallowRef<TRes | null>(null)
  const error = shallowRef<any>(null)
  const controller = ref<AbortController | null>(null)

  const buildURL = () => {
    const base = options.baseURL || ''
    const u = new URL(url, base || window.location.origin)
    const q = options.query || {}
    Object.entries(q).forEach(([k, v]) => {
      if (v !== undefined && v !== null) u.searchParams.set(k, String(v))
    })
    return u.toString()
  }

  const execute = async (override?: Partial<UseFetchOptions<TReq, TRes>>) => {
    if (controller.value) controller.value.abort()
    controller.value = new AbortController()

    loading.value = true
    error.value = null

    try {
      const method = (override?.method || options.method || 'GET').toUpperCase() as any
      const headers = { 'Content-Type': 'application/json', ...(options.headers || {}), ...(override?.headers || {}) }
      const body = override?.body ?? options.body
      const endpoint = buildURL()
      const res = await fetch(endpoint, {
        method,
        headers,
        body: body != null && method !== 'GET' ? JSON.stringify(body) : undefined,
        signal: controller.value.signal,
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const text = await res.text()
      try { data.value = (text ? JSON.parse(text) : null) as any } catch { (data.value as any) = text as any }
      return data.value
    } catch (e) {
      if ((e as any).name === 'AbortError') return null
      error.value = e
      throw e
    } finally {
      loading.value = false
    }
  }

  const abort = () => controller.value?.abort()

  if (options.immediate) {
    void execute()
  }

  return { loading, data, error, execute, abort }
}
