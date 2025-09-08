// 业务错误代码定义
import type { ErrorCodeInfo } from './types'

// 业务相关错误代码
export const BUSINESS_ERROR_CODES: Record<string | number, ErrorCodeInfo> = {
  // 用户认证相关
  'AUTH_001': {
    code: 'AUTH_001',
    message: '用户名或密码错误',
    category: 'auth',
    severity: 'error',
    userAction: '请检查用户名和密码后重试',
    retryable: false
  },
  'AUTH_002': {
    code: 'AUTH_002',
    message: '账号已被禁用',
    category: 'auth',
    severity: 'error',
    userAction: '请联系管理员',
    retryable: false
  },
  'AUTH_003': {
    code: 'AUTH_003',
    message: '验证码错误',
    category: 'auth',
    severity: 'error',
    userAction: '请重新输入验证码',
    retryable: false
  },
  'AUTH_004': {
    code: 'AUTH_004',
    message: 'token已过期',
    category: 'auth',
    severity: 'error',
    userAction: '请重新登录',
    retryable: false
  },

  // 数据相关
  'DATA_001': {
    code: 'DATA_001',
    message: '数据不存在',
    category: 'data',
    severity: 'warning',
    userAction: '请检查查询条件',
    retryable: false
  },
  'DATA_002': {
    code: 'DATA_002',
    message: '数据已存在',
    category: 'data',
    severity: 'warning',
    userAction: '请检查输入数据',
    retryable: false
  },
  'DATA_003': {
    code: 'DATA_003',
    message: '数据格式错误',
    category: 'data',
    severity: 'error',
    userAction: '请检查数据格式',
    retryable: false
  },

  // 系统相关
  'SYS_001': {
    code: 'SYS_001',
    message: '系统维护中',
    category: 'system',
    severity: 'info',
    userAction: '请稍后访问',
    retryable: true
  },
  'SYS_002': {
    code: 'SYS_002',
    message: '系统繁忙',
    category: 'system',
    severity: 'warning',
    userAction: '请稍后重试',
    retryable: true
  },

  // 市场数据相关
  'MARKET_001': {
    code: 'MARKET_001',
    message: '股票代码不存在',
    category: 'market',
    severity: 'error',
    userAction: '请检查股票代码',
    retryable: false
  },
  'MARKET_002': {
    code: 'MARKET_002',
    message: '市场数据获取失败',
    category: 'market',
    severity: 'error',
    userAction: '请稍后重试',
    retryable: true
  },
  'MARKET_003': {
    code: 'MARKET_003',
    message: 'K线数据获取失败',
    category: 'market',
    severity: 'error',
    userAction: '请稍后重试',
    retryable: true
  },
  'MARKET_004': {
    code: 'MARKET_004',
    message: '实时行情获取失败',
    category: 'market',
    severity: 'error',
    userAction: '请稍后重试',
    retryable: true
  }
}