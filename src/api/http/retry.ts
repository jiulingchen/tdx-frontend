// HTTP请求重试逻辑
import { getHttpClient } from './core'
import type { AxiosRequestConfig } from 'axios'
import type { HttpError, RetryConfig } from './types'
import { getErrorInfo, isErrorRetryable } from '../../utils/errorCodes'
import { addBreadcrumb } from '../../utils/sentry'

// 重试配置
const retryConfig: RetryConfig = {
  retries: 3,
  retryDelay: 1000,
  retryCondition: (error: HttpError) => {
    // 使用错误代码映射确定是否可重试
    if (error.code) {
      return isErrorRetryable(error.code)
    }

    // 回退到基于状态的逻辑
    return !error.status || (error.status >= 500 && error.status < 600) || error.status === 429 || error.message.includes('Network Error')
  }
}

// 带重试功能的请求方法
export const requestWithRetry = async <T = any>(config: AxiosRequestConfig, retryCount = 0): Promise<T> => {
  try {
    const http = getHttpClient()
    const response = await http.request<T>(config)
    return response.data
  } catch (error: any) {
    if (error.retryable && retryCount < retryConfig.retries) {
      // console.log(`🔄 Retrying request (${retryCount + 1}/${retryConfig.retries})`)

      // 添加Sentry面包屑用于重试
      addBreadcrumb('http', `Retrying request (${retryCount + 1}/${retryConfig.retries})`, {
        url: config.url,
        method: config.method,
        retryCount: retryCount + 1,
        maxRetries: retryConfig.retries
      })

      await new Promise((resolve) => setTimeout(resolve, retryConfig.retryDelay * (retryCount + 1)))
      return requestWithRetry<T>(config, retryCount + 1)
    }
    throw error
  }
}

// 实用方法
export function setAuthToken(token: string | null) {
  const configStore = (async () => {
    const { useConfigStore } = await import('../../stores/config')
    return useConfigStore()
  })()
  
  configStore.then(store => {
    if (token) {
      store.setAuthToken(token)
    } else {
      store.clearAuth()
    }
  })
}

export function setApiKey(key: string | null) {
  const configStore = (async () => {
    const { useConfigStore } = await import('../../stores/config')
    return useConfigStore()
  })()
  
  configStore.then(store => {
    if (key) {
      store.setApiKey(key)
    } else {
      store.clearAuth()
    }
  })
}