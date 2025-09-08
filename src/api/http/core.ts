// HTTP客户端核心逻辑
import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios'
import { useConfigStore } from '../../stores/config'

// 创建axios实例的配置
interface HttpClientConfig {
  baseURL?: string
  timeout?: number
  headers?: Record<string, string>
}

// 创建axios实例
export function createHttpClient(config?: HttpClientConfig): AxiosInstance {
  // 获取基础URL，优先使用传入的配置，然后是环境变量，最后是config store
  const baseURL = config?.baseURL || (import.meta as any).env?.VITE_API_BASE_URL || undefined

  return axios.create({
    baseURL,
    timeout: config?.timeout || 15000,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Client-Version': '1.0.0',
      ...config?.headers
    }
  })
}

// 重新创建HTTP客户端
let http: AxiosInstance = createHttpClient()

export function recreateHttpClient(): AxiosInstance {
  http = createHttpClient()
  return http
}

// 获取当前HTTP客户端实例
export function getHttpClient(): AxiosInstance {
  return http
}

// 生成唯一请求ID
export function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

// 请求去重逻辑
const pendingMap = new Map<string, AbortController>()

// 生成请求key
export function generateRequestKey(config: AxiosRequestConfig): string {
  const { method, url, params, data } = config
  return [method, url, JSON.stringify(params || {}), JSON.stringify(data || {})].join('&')
}

// 添加待处理请求
export function addPendingRequest(config: AxiosRequestConfig): void {
  const key = generateRequestKey(config)
  if (pendingMap.has(key)) {
    const prev = pendingMap.get(key)!
    prev.abort('Canceled duplicate request')
    pendingMap.delete(key)
  }
  const controller = new AbortController()
  config.signal = controller.signal
  pendingMap.set(key, controller)
}

// 移除待处理请求
export function removePendingRequest(config: AxiosRequestConfig): void {
  const key = generateRequestKey(config)
  if (pendingMap.has(key)) {
    pendingMap.delete(key)
  }
}