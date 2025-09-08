// Error code mapping system
export interface ErrorCodeInfo {
  code: string | number
  message: string
  description: string
  category: 'auth' | 'validation' | 'business' | 'system' | 'network' | 'unknown'
  severity: 'low' | 'medium' | 'high' | 'critical'
  userAction?: string
  retryable: boolean
}

// HTTP Status Code Mappings
export const HTTP_ERROR_CODES: Record<number, ErrorCodeInfo> = {
  // 4xx Client Errors
  400: {
    code: 400,
    message: '请求参数错误',
    description: '客户端发送的请求参数不正确或格式错误',
    category: 'validation',
    severity: 'medium',
    userAction: '请检查输入参数是否正确',
    retryable: false
  },
  401: {
    code: 401,
    message: '认证失败',
    description: '用户未提供有效的认证凭据或凭据已过期',
    category: 'auth',
    severity: 'high',
    userAction: '请重新登录或检查认证凭据',
    retryable: false
  },
  403: {
    code: 403,
    message: '权限不足',
    description: '用户没有权限访问请求的资源',
    category: 'auth',
    severity: 'high',
    userAction: '请联系管理员获取相应权限',
    retryable: false
  },
  404: {
    code: 404,
    message: '资源不存在',
    description: '请求的资源在服务器上不存在',
    category: 'business',
    severity: 'medium',
    userAction: '请检查资源路径是否正确',
    retryable: false
  },
  409: {
    code: 409,
    message: '资源冲突',
    description: '请求与服务器当前状态冲突',
    category: 'business',
    severity: 'medium',
    userAction: '请检查资源状态后重试',
    retryable: true
  },
  422: {
    code: 422,
    message: '请求无法处理',
    description: '请求格式正确但语义错误',
    category: 'validation',
    severity: 'medium',
    userAction: '请检查请求内容是否符合要求',
    retryable: false
  },
  429: {
    code: 429,
    message: '请求过于频繁',
    description: '客户端发送了太多请求，超过了限制',
    category: 'system',
    severity: 'medium',
    userAction: '请稍后重试',
    retryable: true
  },

  // 5xx Server Errors
  500: {
    code: 500,
    message: '服务器内部错误',
    description: '服务器遇到了意外情况，无法完成请求',
    category: 'system',
    severity: 'high',
    userAction: '请稍后重试，如果问题持续请联系管理员',
    retryable: true
  },
  502: {
    code: 502,
    message: '网关错误',
    description: '服务器作为网关或代理，从上游服务器收到无效响应',
    category: 'system',
    severity: 'high',
    userAction: '请稍后重试',
    retryable: true
  },
  503: {
    code: 503,
    message: '服务不可用',
    description: '服务器暂时无法处理请求，通常是由于过载或维护',
    category: 'system',
    severity: 'high',
    userAction: '请稍后重试',
    retryable: true
  },
  504: {
    code: 504,
    message: '网关超时',
    description: '服务器作为网关或代理，没有及时从上游服务器收到响应',
    category: 'system',
    severity: 'high',
    userAction: '请稍后重试',
    retryable: true
  }
}

// Business Error Code Mappings
export const BUSINESS_ERROR_CODES: Record<string, ErrorCodeInfo> = {
  // Authentication & Authorization
  'AUTH_TOKEN_EXPIRED': {
    code: 'AUTH_TOKEN_EXPIRED',
    message: '认证令牌已过期',
    description: '用户的认证令牌已过期，需要重新登录',
    category: 'auth',
    severity: 'medium',
    userAction: '请重新登录',
    retryable: false
  },
  'AUTH_TOKEN_INVALID': {
    code: 'AUTH_TOKEN_INVALID',
    message: '认证令牌无效',
    description: '提供的认证令牌格式不正确或已损坏',
    category: 'auth',
    severity: 'medium',
    userAction: '请重新登录',
    retryable: false
  },
  'INSUFFICIENT_PERMISSIONS': {
    code: 'INSUFFICIENT_PERMISSIONS',
    message: '权限不足',
    description: '用户没有执行此操作的权限',
    category: 'auth',
    severity: 'high',
    userAction: '请联系管理员获取相应权限',
    retryable: false
  },

  // Validation Errors
  'VALIDATION_FAILED': {
    code: 'VALIDATION_FAILED',
    message: '数据验证失败',
    description: '提交的数据不符合验证规则',
    category: 'validation',
    severity: 'medium',
    userAction: '请检查输入数据格式',
    retryable: false
  },
  'REQUIRED_FIELD_MISSING': {
    code: 'REQUIRED_FIELD_MISSING',
    message: '缺少必填字段',
    description: '请求中缺少必需的字段',
    category: 'validation',
    severity: 'medium',
    userAction: '请填写所有必填字段',
    retryable: false
  },
  'INVALID_FORMAT': {
    code: 'INVALID_FORMAT',
    message: '数据格式错误',
    description: '提供的数据格式不正确',
    category: 'validation',
    severity: 'medium',
    userAction: '请检查数据格式',
    retryable: false
  },

  // Business Logic Errors
  'RESOURCE_NOT_FOUND': {
    code: 'RESOURCE_NOT_FOUND',
    message: '资源不存在',
    description: '请求的业务资源不存在',
    category: 'business',
    severity: 'medium',
    userAction: '请检查资源标识符',
    retryable: false
  },
  'RESOURCE_ALREADY_EXISTS': {
    code: 'RESOURCE_ALREADY_EXISTS',
    message: '资源已存在',
    description: '尝试创建的资源已经存在',
    category: 'business',
    severity: 'medium',
    userAction: '请使用不同的标识符',
    retryable: false
  },
  'BUSINESS_RULE_VIOLATION': {
    code: 'BUSINESS_RULE_VIOLATION',
    message: '违反业务规则',
    description: '请求违反了系统的业务规则',
    category: 'business',
    severity: 'medium',
    userAction: '请检查业务规则要求',
    retryable: false
  },

  // System Errors
  'DATABASE_CONNECTION_ERROR': {
    code: 'DATABASE_CONNECTION_ERROR',
    message: '数据库连接错误',
    description: '无法连接到数据库服务',
    category: 'system',
    severity: 'high',
    userAction: '请稍后重试',
    retryable: true
  },
  'EXTERNAL_SERVICE_ERROR': {
    code: 'EXTERNAL_SERVICE_ERROR',
    message: '外部服务错误',
    description: '依赖的外部服务出现错误',
    category: 'system',
    severity: 'high',
    userAction: '请稍后重试',
    retryable: true
  },
  'RATE_LIMIT_EXCEEDED': {
    code: 'RATE_LIMIT_EXCEEDED',
    message: '超出速率限制',
    description: '请求频率超过了系统限制',
    category: 'system',
    severity: 'medium',
    userAction: '请降低请求频率',
    retryable: true
  },

  // Network Errors
  'NETWORK_TIMEOUT': {
    code: 'NETWORK_TIMEOUT',
    message: '网络超时',
    description: '网络请求超时',
    category: 'network',
    severity: 'medium',
    userAction: '请检查网络连接后重试',
    retryable: true
  },
  'NETWORK_CONNECTION_ERROR': {
    code: 'NETWORK_CONNECTION_ERROR',
    message: '网络连接错误',
    description: '无法建立网络连接',
    category: 'network',
    severity: 'medium',
    userAction: '请检查网络设置',
    retryable: true
  }
}

// Get error info by code
export const getErrorInfo = (code: string | number): ErrorCodeInfo => {
  // Try HTTP status codes first
  if (typeof code === 'number' && HTTP_ERROR_CODES[code]) {
    return HTTP_ERROR_CODES[code]
  }
  
  // Try business error codes
  if (typeof code === 'string' && BUSINESS_ERROR_CODES[code]) {
    return BUSINESS_ERROR_CODES[code]
  }
  
  // Try string representation of HTTP codes
  if (typeof code === 'string' && HTTP_ERROR_CODES[parseInt(code)]) {
    return HTTP_ERROR_CODES[parseInt(code)]
  }
  
  // Return default unknown error
  return {
    code,
    message: '未知错误',
    description: '发生了未预期的错误',
    category: 'unknown',
    severity: 'medium',
    userAction: '请联系技术支持',
    retryable: false
  }
}

// Get error info by HTTP status
export const getErrorInfoByStatus = (status: number): ErrorCodeInfo => {
  return HTTP_ERROR_CODES[status] || getErrorInfo(status)
}

// Get error info by business code
export const getErrorInfoByBusinessCode = (code: string): ErrorCodeInfo => {
  return BUSINESS_ERROR_CODES[code] || getErrorInfo(code)
}

// Check if error is retryable
export const isErrorRetryable = (code: string | number): boolean => {
  const errorInfo = getErrorInfo(code)
  return errorInfo.retryable
}

// Get user-friendly error message
export const getUserFriendlyMessage = (code: string | number, fallbackMessage?: string): string => {
  const errorInfo = getErrorInfo(code)
  return errorInfo.message || fallbackMessage || '发生错误，请稍后重试'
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

// 错误代码工具函数
// This file is deprecated. Please use the new modular error code utilities in src/utils/errorCodes/

export * from './errorCodes/index'
