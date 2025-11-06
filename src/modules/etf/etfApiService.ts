import request from '@/api/http'
import type { EtfInfo } from './types'

// 搜索ETF
export const searchEtf = async (keyword: string, market?: 'SH' | 'SZ'): Promise<EtfInfo[]> => {
  try {
    console.log('搜索ETF API调用:', { keyword, market })
    
    // 如果关键字为空，获取市场中的所有ETF（热门ETF）
    const params: any = {
      market: market || 'SH',
      page: 1,
      size: 50 // 增加返回数量以便有更多数据
    }
    
    if (keyword && keyword.trim()) {
      params.query = keyword.trim()
    }
    
    const response = await request<any>({
      url: '/api/etf/list-paged',
      method: 'GET',
      params
    })
    
    console.log('ETF API 完整响应:', response)
    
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
    // 结构3: response.items
    else if (response?.items && Array.isArray(response.items)) {
      items = response.items
    }
    // 结构4: response.data 本身就是数组
    else if (Array.isArray(response?.data)) {
      items = response.data
    }
    // 结构5: response 本身就是数组
    else if (Array.isArray(response)) {
      items = response
    }
    
    console.log('解析后的ETF列表:', items.length, '条')
    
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
    const response = await request<EtfInfo>({
      url: '/api/etf/detail',
      method: 'GET',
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
    const response = await request<any>({
      url: '/api/etf/quote',
      method: 'GET',
      params: {
        symbol,
        market
      }
    })
    
    // 处理不同格式的API响应
    let apiData: any = null
    
    // 结构1: response.data 直接是数据
    if (response?.data && typeof response.data === 'object' && 'symbol' in response.data) {
      apiData = response.data
    }
    // 结构2: response.data.data 是数据
    else if (response?.data?.data && typeof response.data.data === 'object' && 'symbol' in response.data.data) {
      apiData = response.data.data
    }
    // 结构3: response 直接是数据
    else if (response && typeof response === 'object' && 'symbol' in response) {
      apiData = response
    }
    else {
      apiData = response?.data || response || {}
    }
    
    // 确保数值字段是数值类型
    const last = parseFloat(String(apiData.lastPrice || apiData.last || 0))
    const preClose = parseFloat(String(apiData.prevClose || apiData.pre_close || 0))
    let change = 0
    let changePercent = 0
    
    if (preClose !== 0) {
      change = last - preClose
      changePercent = ((last - preClose) / preClose) * 100
    }
    
    return {
      ...apiData,
      symbol: apiData.symbol || symbol,
      name: apiData.name || '',
      market: apiData.market || market,
      lastPrice: last,
      change: apiData.change !== undefined ? parseFloat(String(apiData.change)) : change,
      changePercent: apiData.changePercent !== undefined ? parseFloat(String(apiData.changePercent)) : changePercent,
      volume: parseInt(String(apiData.volume || 0)),
      turnover: parseFloat(String(apiData.turnover || apiData.amount || 0)),
      open: parseFloat(String(apiData.open || 0)),
      high: parseFloat(String(apiData.high || 0)),
      low: parseFloat(String(apiData.low || 0)),
      prevClose: preClose,
      updateTime: apiData.updateTime || apiData.timestamp || new Date().toISOString()
    }
  } catch (error) {
    console.error('获取ETF报价失败:', error)
    throw error
  }
}