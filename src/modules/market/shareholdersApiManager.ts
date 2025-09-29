/**
 * 股东研究API请求管理器
 * 统一管理股东研究相关的API请求，避免重复请求
 */

import { ref, reactive } from 'vue'
import { marketApi } from './marketApi'
import { parseShareholdersContent } from './parsers/shareholdersContentParser'
import type { 
  ControllingShareholdersData,
  ShareholderPlansData,
  ShareholderChangesData,
  ShareholderVariationsData
} from './types'

// 请求状态管理
interface RequestState {
  loading: boolean
  error: string | null
  lastRequestTime: number
  cache: {
    data: any
    timestamp: number
  } | null
}

// 全局请求状态
const requestStates = reactive<Record<string, RequestState>>({})

// 缓存时间（5分钟）- 平衡响应速度和数据新鲜度
const CACHE_DURATION = 5 * 60 * 1000

/**
 * 生成请求键
 */
function getRequestKey(symbol: string, market: string, limit: number): string {
  return `${symbol}-${market}-${limit}`
}

/**
 * 检查缓存是否有效
 */
function isCacheValid(cache: RequestState['cache']): boolean {
  if (!cache) return false
  return Date.now() - cache.timestamp < CACHE_DURATION
}

/**
 * 获取股东研究数据（统一入口）
 */
export async function fetchShareholdersData(symbol: string, market: string, limit: number = 1) {
  const requestKey = getRequestKey(symbol, market, limit)
  
  // 初始化请求状态
  if (!requestStates[requestKey]) {
    requestStates[requestKey] = {
      loading: false,
      error: null,
      lastRequestTime: 0,
      cache: null
    }
  }
  
  const state = requestStates[requestKey]
  
  // 如果正在请求中，等待请求完成而不是返回缓存
  if (state.loading) {
    // 等待当前请求完成
    return new Promise((resolve) => {
      const checkLoading = () => {
        if (!state.loading) {
          resolve({
            loading: false,
            error: state.error,
            data: state.cache?.data || null
          })
        } else {
          setTimeout(checkLoading, 10) // 每10ms检查一次
        }
      }
      checkLoading()
    })
  }
  
  // 检查缓存
  if (isCacheValid(state.cache)) {
    return {
      loading: false,
      error: null,
      data: state.cache!.data
    }
  }
  
  // 发起新请求
  state.loading = true
  state.error = null
  state.lastRequestTime = Date.now()
  
  try {
    const response = await marketApi.getShareholders(symbol, market, limit)
    
    if (response.data?.items?.[0]?.content) {
      const parsedData = parseShareholdersContent(response.data.items[0].content)
      
      // 缓存数据
      state.cache = {
        data: parsedData,
        timestamp: Date.now()
      }
      
      return {
        loading: false,
        error: null,
        data: parsedData
      }
    } else {
      state.error = '未获取到股东数据'
      return {
        loading: false,
        error: state.error,
        data: null
      }
    }
  } catch (err) {
    state.error = err instanceof Error ? err.message : '获取数据失败'
    return {
      loading: false,
      error: state.error,
      data: null
    }
  } finally {
    state.loading = false
  }
}

/**
 * 清除指定请求的缓存
 */
export function clearCache(symbol: string, market: string, limit: number = 1) {
  const requestKey = getRequestKey(symbol, market, limit)
  if (requestStates[requestKey]) {
    requestStates[requestKey].cache = null
  }
}

/**
 * 预加载数据 - 提前获取数据以提升响应速度
 */
export async function preloadShareholdersData(symbol: string, market: string, limit: number = 1) {
  const requestKey = getRequestKey(symbol, market, limit)
  
  // 如果已经有缓存或正在加载，不需要预加载
  if (requestStates[requestKey] && (isCacheValid(requestStates[requestKey].cache) || requestStates[requestKey].loading)) {
    return
  }
  
  // 后台预加载数据
  try {
    await fetchShareholdersData(symbol, market, limit)
  } catch (error) {
    // 预加载失败不影响用户体验
    console.warn('预加载股东数据失败:', error)
  }
}

/**
 * 清除所有缓存
 */
export function clearAllCache() {
  Object.keys(requestStates).forEach(key => {
    requestStates[key].cache = null
  })
}

/**
 * 获取请求状态
 */
export function getRequestState(symbol: string, market: string, limit: number = 1) {
  const requestKey = getRequestKey(symbol, market, limit)
  return requestStates[requestKey] || {
    loading: false,
    error: null,
    lastRequestTime: 0,
    cache: null
  }
}
