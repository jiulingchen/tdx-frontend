import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'

// Simple API response type (align with backend if code/message provided)
export interface ApiResponse<T = any> {
  code?: number
  message?: string
  details?: any
  data?: T
}

// Pending request de-duplication
const pendingMap = new Map<string, AbortController>()
const genKey = (config: AxiosRequestConfig) => {
  const { method, url, params, data } = config
  return [method, url, JSON.stringify(params || {}), JSON.stringify(data || {})].join('&')
}
const addPending = (config: AxiosRequestConfig) => {
  const key = genKey(config)
  if (pendingMap.has(key)) {
    // cancel previous same request
    const prev = pendingMap.get(key)!
    prev.abort('Canceled duplicate request')
    pendingMap.delete(key)
  }
  const controller = new AbortController()
  config.signal = controller.signal
  pendingMap.set(key, controller)
}
const removePending = (config: AxiosRequestConfig) => {
  const key = genKey(config)
  if (pendingMap.has(key)) {
    pendingMap.delete(key)
  }
}

let authToken: string | null = null
export const setAuthToken = (token: string | null) => {
  authToken = token
}

const http: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
})

http.interceptors.request.use(
  (config) => {
    addPending(config)
    // auth
    if (authToken) {
      config.headers = config.headers || {}
      ;(config.headers as any)['Authorization'] = `Bearer ${authToken}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

http.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    removePending(response.config)
    const { data } = response
    // business error normalization if backend returns code/message
    if (data && typeof data === 'object' && 'code' in data && data.code && data.code !== 0) {
      console.warn('API business error:', data)
      return Promise.reject(data)
    }
    return response
  },
  (error) => {
    if (error.config) removePending(error.config)
    if (axios.isCancel(error)) {
      // silent
      return Promise.reject(error)
    }
    // unify error message
    const status = error?.response?.status
    const msg =
      (error?.response?.data?.message as string) || error?.message || 'Network Error'
    console.error('HTTP error:', status, msg)
    return Promise.reject({ status, message: msg, raw: error })
  },
)

export default http
