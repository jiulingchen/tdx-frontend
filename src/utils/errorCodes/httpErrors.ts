// HTTP错误代码定义
import type { ErrorCodeInfo } from './types'

// HTTP相关错误代码
export const HTTP_ERROR_CODES: Record<string | number, ErrorCodeInfo> = {
  // 4xx 客户端错误
  400: {
    code: 400,
    message: '请求参数错误',
    category: 'client',
    severity: 'error',
    userAction: '请检查输入参数是否正确',
    retryable: false
  },
  401: {
    code: 401,
    message: '未授权访问',
    category: 'auth',
    severity: 'error',
    userAction: '请重新登录',
    retryable: false
  },
  403: {
    code: 403,
    message: '权限不足',
    category: 'auth',
    severity: 'error',
    userAction: '请联系管理员获取相应权限',
    retryable: false
  },
  404: {
    code: 404,
    message: '请求的资源不存在',
    category: 'client',
    severity: 'error',
    userAction: '请检查请求路径是否正确',
    retryable: false
  },
  408: {
    code: 408,
    message: '请求超时',
    category: 'network',
    severity: 'error',
    userAction: '请检查网络连接后重试',
    retryable: true
  },
  409: {
    code: 409,
    message: '请求冲突',
    category: 'client',
    severity: 'error',
    userAction: '请稍后重试',
    retryable: true
  },
  429: {
    code: 429,
    message: '请求过于频繁',
    category: 'rate-limit',
    severity: 'warning',
    userAction: '请稍后重试',
    retryable: true
  },

  // 5xx 服务器错误
  500: {
    code: 500,
    message: '服务器内部错误',
    category: 'server',
    severity: 'error',
    userAction: '请稍后重试或联系技术支持',
    retryable: true
  },
  502: {
    code: 502,
    message: '网关错误',
    category: 'server',
    severity: 'error',
    userAction: '请稍后重试',
    retryable: true
  },
  503: {
    code: 503,
    message: '服务不可用',
    category: 'server',
    severity: 'error',
    userAction: '请稍后重试',
    retryable: true
  },
  504: {
    code: 504,
    message: '网关超时',
    category: 'network',
    severity: 'error',
    userAction: '请检查网络连接后重试',
    retryable: true
  },

  // 网络错误
  'NETWORK_ERROR': {
    code: 'NETWORK_ERROR',
    message: '网络连接失败',
    category: 'network',
    severity: 'error',
    userAction: '请检查网络连接',
    retryable: true
  },
  'ECONNABORTED': {
    code: 'ECONNABORTED',
    message: '连接超时',
    category: 'network',
    severity: 'error',
    userAction: '请检查网络连接后重试',
    retryable: true
  },
  'ECONNREFUSED': {
    code: 'ECONNREFUSED',
    message: '连接被拒绝',
    category: 'network',
    severity: 'error',
    userAction: '请稍后重试',
    retryable: true
  }
}