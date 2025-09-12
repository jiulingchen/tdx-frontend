import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse, type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'
import { useConfigStore } from '../modules/user/config'
import { useI18nStore } from '../modules/user/i18n'
import { getErrorInfo, getUserFriendlyMessage, isErrorRetryable } from '../utils/errorCodes'
import { captureError, captureMessage, addBreadcrumb } from '../utils/sentry'
import { useAuthStore } from '../modules/user/auth'
import { readCsrfToken, redactSensitive } from '../utils/security'

// Enhanced API response type
export interface ApiResponse<T = any> {
  code?: number
  message?: string
  details?: any
  data?: T
  success?: boolean
}

// Enhanced HTTP error types
export interface HttpError {
  status: number
  message: string
  code?: string | number
  details?: any
  raw?: any
  retryable?: boolean
  category?: string
  severity?: string
  userAction?: string
}

// Request retry configuration
interface RetryConfig {
  retries: number
  retryDelay: number
  retryCondition: (error: HttpError) => boolean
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

// Enhanced retry logic with error code support
const retryConfig: RetryConfig = {
  retries: 3,
  retryDelay: 1000,
  retryCondition: (error: HttpError) => {
    // Use error code mapping to determine retryability
    if (error.code) {
      return isErrorRetryable(error.code)
    }
    
    // Fallback to status-based logic
    return (
      !error.status || 
      (error.status >= 500 && error.status < 600) || 
      error.status === 429 ||
      error.message.includes('Network Error')
    )
  }
}

// Create axios instance with dynamic configuration
const createHttpClient = (): AxiosInstance => {
  return axios.create({
    // 使用相对路径，让Vite代理处理
    baseURL: '',  // 修改为使用空字符串，不添加任何前缀
    timeout: 30000, // 增加超时时间到30秒
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Client-Version': '1.0.0',
    }
  })
}

// Global HTTP client instance
let http: AxiosInstance = createHttpClient()

// Recreate client when configuration changes
export const recreateHttpClient = () => {
  http = createHttpClient()
  setupInterceptors()
}

// Enhanced request interceptor with Sentry breadcrumbs
const requestInterceptor = (config: InternalAxiosRequestConfig) => {
  const configStore = useConfigStore()
  const i18nStore = useI18nStore()
  const auth = useAuthStore()
  
  // Add pending request tracking
  addPending(config)
  
  // Update base URL if needed (only if configStore has a valid URL)
  if (configStore.currentApiUrl && config.baseURL !== configStore.currentApiUrl) {
    config.baseURL = configStore.currentApiUrl
  }
  
  // Add authentication headers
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
  
  // Add request ID for tracking
  config.headers = config.headers || {}
  config.headers['X-Request-ID'] = generateRequestId()
  
  // Add language header
  config.headers['Accept-Language'] = i18nStore.currentLocale
  
  // Add Sentry breadcrumb for request
  addBreadcrumb('http', `HTTP ${config.method?.toUpperCase()} ${config.url}`, {
    method: config.method,
    url: config.url,
    baseURL: config.baseURL,
    timeout: config.timeout
  })
  
  // Log request in development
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

// Enhanced response interceptor with error code mapping
const responseInterceptor = (response: AxiosResponse<ApiResponse>) => {
  const i18nStore = useI18nStore()
  
  // Remove pending request
  removePending(response.config)
  
  // Add Sentry breadcrumb for successful response
  addBreadcrumb('http', `HTTP ${response.status} ${response.config.url}`, {
    status: response.status,
    statusText: response.statusText,
    url: response.config.url,
    method: response.config.method
  })
  
  // Log response in development
  if (import.meta.env.DEV) {
    // console.log('✅ HTTP Response:', {
    //   status: response.status,
    //   statusText: response.statusText,
    //   url: response.config.url,
    //   data: response.data
    // })
  }
  
  // Handle business logic errors with enhanced error code mapping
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
      
      // Report business error to Sentry
      captureMessage(`Business Error: ${error.message}`, 'warning', {
        errorCode: error.code,
        category: error.category,
        severity: error.severity,
        url: response.config.url,
        method: response.config.method
      })
      
      // console.warn('API business error:', error)
      return Promise.reject(error)
    }
  }
  
  return response
}

// Enhanced error interceptor with error code mapping and Sentry reporting
const errorInterceptor = async (error: AxiosError | any): Promise<never> => {
  const i18nStore = useI18nStore()
  const auth = useAuthStore()
  
  // Remove pending request
  if (error.config) {
    removePending(error.config)
  }
  
  // Handle cancellation
  if (axios.isCancel(error)) {
    return Promise.reject(error)
  }
  
  // Extract error information safely
  const status = error.response?.status || 0
  const responseData = error.response?.data as any
  const businessCode = responseData?.code || error.code
  
  // 401 refresh-and-retry
  if (status === 401 && !error.config?._retry) {
    error.config._retry = true
    const refreshed = await auth.refresh()
    if (refreshed) {
      // Update Authorization header and retry
      const token = auth.accessToken
      if (token) {
        error.config.headers = error.config.headers || {}
        error.config.headers['Authorization'] = `Bearer ${token}`
      }
      try {
        return await http.request(error.config)
      } catch (e) {
        // fallthrough to standard handling
      }
    }
  }
  
  // Get error information from error code mapping
  const errorInfo = getErrorInfo(businessCode)
  
  // Create enhanced error object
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
  
  // Determine if error is retryable using error code mapping
  httpError.retryable = retryConfig.retryCondition(httpError)
  
  // Add Sentry breadcrumb for error
  addBreadcrumb('http', `HTTP Error ${status} ${error.config?.url}`, {
    status,
    url: error.config?.url,
    method: error.config?.method,
    errorCode: businessCode,
    category: errorInfo.category,
    severity: errorInfo.severity
  })
  
  // Report error to Sentry
  captureError(error, {
    errorCode: businessCode,
    status,
    url: error.config?.url,
    method: error.config?.method,
    category: errorInfo.category,
    severity: errorInfo.severity,
    retryable: httpError.retryable
  })
  
  // Log error
  // console.error('❌ HTTP Error:', httpError)
  
  // Enhanced error handling with user-friendly messages and actions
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

// Setup interceptors
const setupInterceptors = () => {
  http.interceptors.request.use(requestInterceptor, Promise.reject)
  http.interceptors.response.use(responseInterceptor, errorInterceptor)
}

// Generate unique request ID
const generateRequestId = (): string => {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

// Enhanced request method with retry logic and error code support
export const requestWithRetry = async <T = any>(
  config: AxiosRequestConfig,
  retryCount = 0
): Promise<T> => {
  try {
    const response = await http.request<T>(config)
    return response.data
  } catch (error: any) {
    if (error.retryable && retryCount < retryConfig.retries) {
      // console.log(`🔄 Retrying request (${retryCount + 1}/${retryConfig.retries})`)
      
      // Add Sentry breadcrumb for retry
      addBreadcrumb('http', `Retrying request (${retryCount + 1}/${retryConfig.retries})`, {
        url: config.url,
        method: config.method,
        retryCount: retryCount + 1,
        maxRetries: retryConfig.retries
      })
      
      await new Promise(resolve => setTimeout(resolve, retryConfig.retryDelay * (retryCount + 1)))
      return requestWithRetry<T>(config, retryCount + 1)
    }
    throw error
  }
}

// Utility methods
export const setAuthToken = (token: string | null) => {
  const configStore = useConfigStore()
  if (token) {
    configStore.setAuthToken(token)
  } else {
    configStore.clearAuth()
  }
}

export const setApiKey = (key: string | null) => {
  const configStore = useConfigStore()
  if (key) {
    configStore.setApiKey(key)
  } else {
    configStore.clearAuth()
  }
}

// Setup initial interceptors
setupInterceptors()

// Export the enhanced HTTP client
export default http

// Export types for external use
export type { AxiosInstance, AxiosRequestConfig, AxiosResponse }