import type { RealTimeQuoteData } from '../types'
import type { Schemas } from '@/types/generated/api-types'

export async function fetchEtfQuote(symbol: string, market: 'SH' | 'SZ'): Promise<RealTimeQuoteData> {
  try {
    const response = await fetch(`/api/etf/quote?symbol=${symbol}&market=${market}`)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const data = await response.json()
    
    // 转换API响应为前端格式
    const quote: RealTimeQuoteData = {
      symbol: data.symbol,
      name: data.name || '',
      market: data.market,
      last: data.last || 0,
      open: data.open || 0,
      high: data.high || 0,
      low: data.low || 0,
      pre_close: data.pre_close || 0,
      volume: data.volume || '0',
      amount: data.amount || 0,
      timestamp: data.timestamp || new Date().toISOString(),
      change: data.last && data.pre_close ? data.last - data.pre_close : 0,
      change_percent: data.last && data.pre_close ? ((data.last - data.pre_close) / data.pre_close) * 100 : 0
    }
    
    return quote
  } catch (error) {
    console.error('获取ETF报价失败:', error)
    throw new Error(`获取ETF报价失败: ${error instanceof Error ? error.message : '未知错误'}`)
  }
}

export function adaptEtfQuote(quote: Schemas['Quote'], name?: string): RealTimeQuoteData {
  return {
    symbol: quote.symbol,
    name: quote.name || name || '',
    market: quote.market,
    last: quote.last || 0,
    open: quote.open || 0,
    high: quote.high || 0,
    low: quote.low || 0,
    pre_close: quote.pre_close || 0,
    volume: quote.volume || '0',
    amount: quote.amount || 0,
    timestamp: quote.timestamp || new Date().toISOString(),
    change: quote.last && quote.pre_close ? quote.last - quote.pre_close : 0,
    change_percent: quote.last && quote.pre_close ? ((quote.last - quote.pre_close) / quote.pre_close) * 100 : 0
  }
}