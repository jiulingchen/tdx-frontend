import { serviceRegistry, SERVICE_KEYS, type ICbQuoteApiService } from '@/core'
import type { RealTimeQuoteData } from '../types'

/**
 * 可转债数据适配器
 */
export async function fetchCbQuote(symbol: string): Promise<RealTimeQuoteData> {
  try {
    // 根据可转债代码前缀自动推断市场参数
    const correctMarket = getMarketFromSymbol(symbol);
    
    // 通过依赖注入获取CB报价API服务，避免直接依赖
    const cbQuoteApiService = serviceRegistry.get<ICbQuoteApiService>(SERVICE_KEYS.CB_QUOTE_API)
    if (!cbQuoteApiService) {
      throw new Error('CB报价API服务未注册')
    }
    const response = await cbQuoteApiService.getQuote({
      symbol,
      market: correctMarket
    })
    
    // 检查响应是否成功
    if (!response.success || !response.data) {
      throw new Error(response.message || '获取可转债报价失败')
    }
    
    // 处理不同格式的API响应
    const apiData: any = response.data;
    
    // 确保我们有正确的数据格式
    const quoteData: any = {
      symbol: apiData.symbol || symbol,
      name: apiData.name || '',
      market: apiData.market || correctMarket,
      lastPrice: parseFloat(String(apiData.lastPrice || apiData.last || 0)),
      change: parseFloat(String(apiData.lastPrice || apiData.last || 0)) - parseFloat(String(apiData.prevClose || apiData.pre_close || 0)),
      changePercent: parseFloat(String(apiData.prevClose || apiData.pre_close || 0)) && parseFloat(String(apiData.prevClose || apiData.pre_close || 0)) !== 0 
        ? ((parseFloat(String(apiData.lastPrice || apiData.last || 0)) - parseFloat(String(apiData.prevClose || apiData.pre_close || 0))) / parseFloat(String(apiData.prevClose || apiData.pre_close || 1))) * 100 
        : 0,
      volume: parseInt(String(apiData.volume || 0)),
      turnover: parseFloat(String(apiData.turnover || apiData.amount || 0)),
      open: parseFloat(String(apiData.open || 0)),
      high: parseFloat(String(apiData.high || 0)),
      low: parseFloat(String(apiData.low || 0)),
      prevClose: parseFloat(String(apiData.prevClose || apiData.pre_close || 0)),
      updateTime: apiData.updateTime || apiData.timestamp || new Date().toISOString(),
      // 可转债特有的字段，设置默认值
      conversionPremium: 0,
      bondYield: 0,
      impliedVolatility: 0,
      underlyingPrice: 0,
      underlyingChange: 0,
      underlyingChangePercent: 0
    };
    
    // 将可转债数据转换为通用格式
    return {
      symbol: quoteData.symbol,
      name: quoteData.name,
      market: quoteData.market,
      lastPrice: quoteData.lastPrice,
      change: quoteData.change,
      changePercent: quoteData.changePercent,
      volume: quoteData.volume,
      turnover: quoteData.turnover,
      open: quoteData.open,
      high: quoteData.high,
      low: quoteData.low,
      prevClose: quoteData.prevClose,
      updateTime: quoteData.updateTime
    }
  } catch (error: any) {
    // 如果是取消错误，重新抛出
    if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
      throw error
    }
    // 其他错误统一处理
    // 获取可转债报价失败
    throw new Error(`获取可转债报价失败: ${error?.message || error?.toString() || '未知错误'}`)
  }
}

// 根据可转债代码前缀推断市场参数
function getMarketFromSymbol(symbol: string): 'SH' | 'SZ' {
  // 沪市可转债代码以"11"开头
  if (symbol.startsWith('11')) {
    return 'SH'
  }
  // 深市可转债代码以"12"开头
  else if (symbol.startsWith('12')) {
    return 'SZ'
  }
  // 如果无法根据前缀判断，默认使用SZ
  else {
    return 'SZ'
  }
}