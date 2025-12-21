import http from '@/api/http'
import type { EtfInfo } from './types'

/**
 * ETF信息API服务
 */
export class EtfInfoApiService {
  /**
   * 获取ETF信息
   */
  static async getEtfInfo(params: { symbol: string; market: 'SH' | 'SZ' }, signal?: AbortSignal): Promise<any> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }

    try {
      const response = await http.get('/api/etf/info', {
        params: {
          symbol: params.symbol,
          market: params.market
        },
        timeout: 30000,
        signal
      })

      return response.data
    } catch (error: any) {
      // 如果请求被取消，直接重新抛出错误
      if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
        throw error
      }
      
      console.error('获取ETF信息失败:', error)
      throw error
    }
  }
}

// 搜索ETF
export const searchEtf = async (keyword: string, market?: 'SH' | 'SZ'): Promise<EtfInfo[]> => {
  try {
    // 如果关键字为空，获取市场中的所有ETF（热门ETF）
    const params: any = {
      market: market || 'SH',
      page: 1,
      size: 50 // 增加返回数量以便有更多数据
    }
    
    if (keyword && keyword.trim()) {
      params.query = keyword.trim()
    }
    
    const response = await http.get('/api/etf/list-paged', {
      params
    })
    
    // 尝试多种可能的响应结构
    let items: EtfInfo[] = []
    
    // 结构1: response.data.items
    if (response?.data?.items && Array.isArray(response.data.items)) {
      items = response.data.items
    }
    // 结构2: response.data.data.items
    else if (response?.data?.data?.items && Array.isArray(response.data.data.items)) {
      items = response.data.data.items
    }
    // 结构3: response.data 本身就是数组
    else if (Array.isArray(response?.data)) {
      items = response.data
    }
    
    return items
  } catch (error) {
    console.error('搜索ETF失败:', error)
    // 如果API失败，返回空数组而不是抛出错误
    return []
  }
}

// 获取ETF详情
export const getEtfDetail = async (symbol: string, market: 'SH' | 'SZ'): Promise<EtfInfo | null> => {
  try {
    const response = await http.get<EtfInfo>('/api/etf/detail', {
      params: {
        symbol,
        market
      }
    })
    return response.data
  } catch (error) {
    console.error('获取ETF详情失败:', error)
    return null
  }
}

// 获取ETF报价
export const fetchEtfQuote = async (symbol: string, market: 'SH' | 'SZ'): Promise<any> => {
  try {
    const response = await http.get('/api/etf/quote', {
      params: {
        symbol,
        market
      },
      timeout: 8000 // 8秒超时，与后端5秒超时+缓冲时间匹配
    })
    
    // 处理不同格式的API响应
    // http.get 返回的是 AxiosResponse，其中 response.data 是实际的响应数据
    let apiData: any = null
    
    // 标准axios响应格式：response.data 是实际数据
    if (response?.data && typeof response.data === 'object') {
      // 检查 response.data 是否包含报价数据的特征字段（适配多种字段名）
      if ('symbol' in response.data || 'last' in response.data || 'lastPrice' in response.data || 'last_price' in response.data) {
        apiData = response.data
        // 适配字段映射：后端返回 last_price，前端使用 last
        if (apiData.last_price !== undefined && apiData.last === undefined) {
          apiData.last = apiData.last_price
        }
        if (apiData.pre_close !== undefined && apiData.preClose === undefined) {
          apiData.preClose = apiData.pre_close
        }
      }
      // 如果 response.data 是数组，取第一个元素
      else if (Array.isArray(response.data) && response.data.length > 0) {
        apiData = response.data[0]
      }
      // 如果 response.data.data 存在且包含报价数据
      else if (response.data.data && typeof response.data.data === 'object' && ('symbol' in response.data.data || 'last' in response.data.data || 'lastPrice' in response.data.data)) {
        apiData = response.data.data
      }
      // 其他情况，直接使用 response.data
      else {
        apiData = response.data
      }
    }
    // 如果 response 本身是数据对象（非axios响应格式，这种情况不应该发生）
    else if (response && typeof response === 'object' && !('data' in response) && ('symbol' in response || 'last' in response || 'lastPrice' in response)) {
      apiData = response
    }
    // 其他情况，尝试使用 response.data 或 response
    else {
      apiData = response?.data || response || {}
    }
    
    // 检查数据是否为空或无效
    if (!apiData || (typeof apiData === 'object' && Object.keys(apiData).length === 0)) {
      throw new Error('获取ETF报价失败: API返回空数据')
    }
    
    // 验证数据是否包含必要的字段
    if (!('symbol' in apiData || 'last' in apiData || 'lastPrice' in apiData)) {
      throw new Error('获取ETF报价失败: API返回数据格式无效')
    }
    
    // 确保数值字段是数值类型，使用空值合并运算符处理null/undefined
    // 优先使用 last_price（与后端统一），兼容 lastPrice 和 last
    // 字段映射：后端返回 last_price，前端使用 last
    const last = parseFloat(String(apiData?.last_price ?? apiData?.lastPrice ?? apiData?.last ?? 0))
    const preClose = parseFloat(String(apiData?.pre_close ?? apiData?.preClose ?? apiData?.prevClose ?? apiData?.preClosePrice ?? 0))
    let change = 0
    let changePercent = 0
    
    if (preClose !== 0) {
      change = last - preClose
      changePercent = ((last - preClose) / preClose) * 100
    }
    
    return {
      ...apiData,
      symbol: apiData?.symbol || symbol,
      name: apiData?.name || '',
      market: apiData?.market || market,
      lastPrice: last,
      change: apiData?.change !== undefined && apiData.change !== null ? parseFloat(String(apiData.change)) : change,
      changePercent: apiData?.changePercent !== undefined && apiData.changePercent !== null ? parseFloat(String(apiData.changePercent)) : changePercent,
      volume: parseInt(String(apiData?.volume ?? 0)),
      turnover: parseFloat(String(apiData?.turnover ?? apiData?.amount ?? 0)),
      open: parseFloat(String(apiData?.open ?? 0)),
      high: parseFloat(String(apiData?.high ?? 0)),
      low: parseFloat(String(apiData?.low ?? 0)),
      prevClose: preClose,
      updateTime: apiData?.updateTime ?? apiData?.timestamp ?? new Date().toISOString()
    }
  } catch (error: any) {
    // 如果是请求被取消（重复请求去重），不记录为错误
    if (error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError' || error?.message === 'canceled' || error?.message?.includes('canceled')) {
      // 静默处理取消的请求，这是正常的去重行为
      return null
    }
    
    // 如果是超时错误，返回null而不是抛出错误（允许调用方使用缓存数据）
    if (error?.code === 'ECONNABORTED' || 
        error?.message?.includes('timeout') ||
        error?.response?.status === 504) {
      console.warn(`获取ETF报价超时: symbol=${symbol}, market=${market}`, error)
      return null
    }
    
    // 如果是网络错误或其他错误，记录并抛出
    console.error('获取ETF报价失败:', error)
    throw error
  }
}