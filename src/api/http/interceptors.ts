// HTTP拦截器
import type { InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios'
import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useConfigStore } from '@/stores'
import { useI18nStore } from '@/modules/user/i18n'
import { getErrorInfo, getUserFriendlyMessage } from '../../utils/errorCodes'
import { captureError, captureMessage, addBreadcrumb } from '../../utils/sentry'
import { useAuthStore } from '@/stores'
import { readCsrfToken, redactSensitive } from '../../utils/security'
import { addPendingRequest, removePendingRequest, generateRequestId } from './core'
import type { ApiResponse, HttpError } from './types'

// 请求拦截器
export function requestInterceptor(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  const configStore = useConfigStore()
  const i18nStore = useI18nStore()
  const auth = useAuthStore()

  // 添加待处理请求跟踪
  addPendingRequest(config)

  // 更新基础URL（如果需要）
  if (config.baseURL !== configStore.currentApiUrl) {
    config.baseURL = configStore.currentApiUrl
  }

  // 添加认证头
  const token = auth.accessToken || configStore.authToken
  if (token) {
    config.headers = config.headers || {}
    config.headers['Authorization'] = `Bearer ${token}`
  }

  if (configStore.apiKey) {
    config.headers = config.headers || {}
    config.headers['X-API-Key'] = configStore.apiKey
  }

  // CSRF token header if available
  const csrf = readCsrfToken()
  if (csrf) {
    config.headers = config.headers || {}
    config.headers['X-CSRF-Token'] = csrf
  }

  // 添加请求ID用于跟踪
  config.headers = config.headers || {}
  config.headers['X-Request-ID'] = generateRequestId()

  // 添加语言头
  config.headers['Accept-Language'] = i18nStore.currentLocale

  // 添加Sentry面包屑用于请求
  addBreadcrumb('http', `HTTP ${config.method?.toUpperCase()} ${config.url}`, {
    method: config.method,
    url: config.url,
    baseURL: config.baseURL,
    timeout: config.timeout
  })

  // 在开发环境中记录请求
  if (import.meta.env.DEV) {
    // console.log('🚀 HTTP Request:', {
    //   method: config.method?.toUpperCase(),
    //   url: config.url,
    //   baseURL: config.baseURL,
    //   headers: config.headers,
    //   params: config.params,
    //   data: config.data
    // })
  }

  return config
}

// 响应拦截器
export function responseInterceptor(response: AxiosResponse<ApiResponse>): AxiosResponse<ApiResponse> {
  const i18nStore = useI18nStore()

  // 移除待处理请求
  removePendingRequest(response.config)

  // 添加Sentry面包屑用于成功响应
  addBreadcrumb('http', `HTTP ${response.status} ${response.config.url}`, {
    status: response.status,
    statusText: response.statusText,
    url: response.config.url,
    method: response.config.method
  })

  // 在开发环境中记录响应
  if (import.meta.env.DEV) {
    // console.log('✅ HTTP Response:', {
    //   status: response.status,
    //   statusText: response.statusText,
    //   url: response.config.url,
    //   data: response.data
    // })
  }

  // 处理业务逻辑错误
  const { data } = response
  if (data && typeof data === 'object') {
    if ('code' in data && data.code && data.code !== 0 && data.code !== 200) {
      const errorInfo = getErrorInfo(data.code)
      const error: HttpError = {
        status: response.status,
        message: data.message || errorInfo.message || i18nStore.getTranslation()('common.error'),
        code: data.code,
        details: data.details,
        raw: data,
        category: errorInfo.category,
        severity: errorInfo.severity,
        userAction: errorInfo.userAction,
        retryable: errorInfo.retryable
      }

      // 报告业务错误到Sentry
      captureMessage(`Business Error: ${error.message}`, 'warning', {
        errorCode: error.code,
        category: error.category,
        severity: error.severity,
        url: response.config.url,
        method: response.config.method
      })

      // console.warn('API business error:', error)
      // 抛出错误而不是返回Promise.reject
      throw error
    }
  }

  return response
}

// 错误拦截器
export async function errorInterceptor(error: AxiosError | any): Promise<never> {
  const i18nStore = useI18nStore()
  const auth = useAuthStore()

  // 移除待处理请求
  if (error.config) {
    removePendingRequest(error.config)
  }

  // 处理取消请求
  if (axios.isCancel(error)) {
    return Promise.reject(error)
  }

  // 安全提取错误信息
  const status = error.response?.status || 0
  const responseData = error.response?.data as any
  const businessCode = responseData?.code || error.code

  // 401 刷新并重试
  if (status === 401 && !error.config?._retry) {
    error.config._retry = true
    const refreshed = await auth.refresh()
    if (refreshed) {
      // 更新Authorization头并重试
      const token = auth.accessToken
      if (token) {
        error.config.headers = error.config.headers || {}
        error.config.headers['Authorization'] = `Bearer ${token}`
      }
      try {
        const http = (await import('./core')).getHttpClient()
        return await http.request(error.config)
      } catch (e) {
        // 降级到标准处理
      }
    }
  }

  // 从错误代码映射获取错误信息
  const errorInfo = getErrorInfo(businessCode)

  // 创建增强的错误对象
  const safeMessage = redactSensitive(responseData?.message || error.message || '')
  const httpError: HttpError = {
    status,
    message: safeMessage || errorInfo.message || i18nStore.getTranslation()('common.error'),
    code: businessCode,
    details: responseData?.details,
    raw: error,
    category: errorInfo.category,
    severity: errorInfo.severity,
    userAction: errorInfo.userAction,
    retryable: errorInfo.retryable
  }

  // 添加Sentry面包屑用于错误
  addBreadcrumb('http', `HTTP Error ${status} ${error.config?.url}`, {
    status,
    url: error.config?.url,
    method: error.config?.method,
    errorCode: businessCode,
    category: errorInfo.category,
    severity: errorInfo.severity
  })

  // 报告错误到Sentry
  captureError(error, {
    errorCode: businessCode,
    status,
    url: error.config?.url,
    method: error.config?.method,
    category: errorInfo.category,
    severity: errorInfo.severity,
    retryable: httpError.retryable
  })

  // 记录错误
  // console.error('❌ HTTP Error:', httpError)

  // 增强的错误处理与用户友好的消息和操作
  if (httpError.status === 401) {
    const configStore = useConfigStore()
    configStore.clearAuth()
    auth.clear()

    const message = getUserFriendlyMessage(businessCode, '认证失败，请重新登录')
    ElMessage.error(message)

    if (httpError.userAction) {
      ElMessage.info(`提示: ${httpError.userAction}`)
    }
  } else if (httpError.status === 403) {
    const message = getUserFriendlyMessage(businessCode, '权限不足')
    ElMessage.error(message)

    if (httpError.userAction) {
      ElMessage.info(`提示: ${httpError.userAction}`)
    }
  } else if (httpError.status === 404) {
    const message = getUserFriendlyMessage(businessCode, '请求的资源不存在')
    ElMessage.error(message)

    if (httpError.userAction) {
      ElMessage.info(`提示: ${httpError.userAction}`)
    }
  } else if (httpError.status === 429) {
    const message = getUserFriendlyMessage(businessCode, '请求过于频繁，请稍后重试')
    ElMessage.error(message)

    if (httpError.userAction) {
      ElMessage.info(`提示: ${httpError.userAction}`)
    }
  } else if (httpError.status >= 500) {
    const message = getUserFriendlyMessage(businessCode, '服务器内部错误')
    ElMessage.error(message)

    if (httpError.userAction) {
      ElMessage.info(`提示: ${httpError.userAction}`)
    }
  } else if (httpError.status === 0) {
    const message = getUserFriendlyMessage(businessCode, '网络连接失败，请检查网络设置')
    ElMessage.error(message)

    if (httpError.userAction) {
      ElMessage.info(`提示: ${httpError.userAction}`)
    }
  } else {
    const message = getUserFriendlyMessage(businessCode, httpError.message)
    ElMessage.error(message)

    if (httpError.userAction) {
      ElMessage.info(`提示: ${httpError.userAction}`)
    }
  }

  return Promise.reject(httpError)
}