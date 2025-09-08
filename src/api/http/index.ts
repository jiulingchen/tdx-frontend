// HTTP客户端入口文件
import { createHttpClient, recreateHttpClient, getHttpClient } from './core'
import { requestInterceptor, responseInterceptor, errorInterceptor } from './interceptors'
import { requestWithRetry } from './retry'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import type { ApiResponse, HttpError } from './types'

// 设置拦截器
const setupInterceptors = (http: AxiosInstance) => {
  http.interceptors.request.use(requestInterceptor, Promise.reject)
  http.interceptors.response.use(responseInterceptor, errorInterceptor)
}

// 初始化HTTP客户端
let http: AxiosInstance = createHttpClient()
setupInterceptors(http)

// 重新创建客户端
export const recreateHttp = () => {
  http = recreateHttpClient()
  setupInterceptors(http)
}

// 导出增强的HTTP客户端
export default http

// 导出工具方法
export { requestWithRetry, getHttpClient, recreateHttpClient }

// 导出类型
export type { AxiosInstance, AxiosRequestConfig, AxiosResponse, ApiResponse, HttpError }