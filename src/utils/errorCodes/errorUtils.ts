import type { ErrorCodeInfo } from './types'
import { HTTP_ERROR_CODES } from './httpErrors'
import { BUSINESS_ERROR_CODES } from './businessErrors'

// 获取错误信息
export function getErrorInfo(code: string | number): ErrorCodeInfo {
  // 首先查找业务错误代码
  if (BUSINESS_ERROR_CODES[code]) {
    return BUSINESS_ERROR_CODES[code]
  }
  
  // 然后查找HTTP错误代码
  if (HTTP_ERROR_CODES[code]) {
    return HTTP_ERROR_CODES[code]
  }
  
  // 默认错误信息
  return {
    code,
    message: '未知错误',
    category: 'unknown',
    severity: 'error',
    retryable: false
  }
}

// 检查错误是否可重试
export function isErrorRetryable(code: string | number): boolean {
  const errorInfo = getErrorInfo(code)
  return errorInfo.retryable
}

// 获取用户友好的错误消息
export function getUserFriendlyMessage(code: string | number, defaultMessage: string): string {
  const errorInfo = getErrorInfo(code)
  return errorInfo.message || defaultMessage
}

// Get error info by HTTP status
export const getErrorInfoByStatus = (status: number): ErrorCodeInfo => {
  return HTTP_ERROR_CODES[status] || getErrorInfo(status)
}

// Get error info by business code
export const getErrorInfoByBusinessCode = (code: string): ErrorCodeInfo => {
  return BUSINESS_ERROR_CODES[code] || getErrorInfo(code)
}

// Get error category
export const getErrorCategory = (code: string | number): string => {
  const errorInfo = getErrorInfo(code)
  return errorInfo.category
}

// Get error severity
export const getErrorSeverity = (code: string | number): string => {
  const errorInfo = getErrorInfo(code)
  return errorInfo.severity
}