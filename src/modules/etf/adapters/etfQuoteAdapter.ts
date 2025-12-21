/**
 * ETF报价适配器
 * 将ETF API数据转换为统一格式
 * 从组件层移到模块层，避免模块依赖组件
 */

import type { RealTimeQuoteData } from '@/core/types/shared'
import { serviceRegistry, SERVICE_KEYS, type IEtfQuoteApiService } from '@/core'

/**
 * 获取ETF报价数据
 */
export async function fetchEtfQuote(symbol: string, market: 'SH' | 'SZ'): Promise<RealTimeQuoteData | null> {
  try {
    // 通过依赖注入获取ETF报价API服务，避免直接依赖
    const etfQuoteApiService = serviceRegistry.get<IEtfQuoteApiService>(SERVICE_KEYS.ETF_QUOTE_API)
    if (!etfQuoteApiService) {
      throw new Error('ETF报价API服务未注册')
    }
    const apiData = await etfQuoteApiService.fetchEtfQuote(symbol, market)
    
    if (!apiData) {
      return null
    }

    const quoteData = apiData.data || apiData
    
    // 转换为统一格式
    const quote: RealTimeQuoteData = {
      symbol: quoteData?.symbol || symbol,
      name: quoteData?.name || '',
      market: quoteData?.market || market,
      lastPrice: quoteData?.last_price ?? quoteData?.last ?? quoteData?.lastPrice ?? 0,
      openPrice: quoteData?.open || quoteData?.openPrice,
      open: quoteData?.open || quoteData?.openPrice,
      highPrice: quoteData?.high || quoteData?.highPrice,
      high: quoteData?.high || quoteData?.highPrice,
      lowPrice: quoteData?.low || quoteData?.lowPrice,
      low: quoteData?.low || quoteData?.lowPrice,
      // 优先使用 pre_close（与后端统一），兼容 preClosePrice 和 prevClose
      preClosePrice: quoteData?.pre_close ?? quoteData?.preClosePrice ?? quoteData?.prevClose ?? 0,
      prevClose: quoteData?.pre_close ?? quoteData?.preClosePrice ?? quoteData?.prevClose ?? 0,
      volume: quoteData?.volume || 0,
      amount: quoteData?.amount,
      turnover: quoteData?.turnover || quoteData?.amount,
      change: quoteData?.change ?? 0,
      changePercent: quoteData?.changePercent ?? 0,
      updateTime: quoteData?.updateTime || quoteData?.timestamp
    }

    return quote
  } catch (error: any) {
    if (error?.message?.includes('canceled') || error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
      return null
    }
    throw error
  }
}

