import { useQuoteStore } from '@/modules/market/quoteStore'
import type { RealTimeQuoteData } from '../types'

/**
 * 股票数据适配器
 */
export async function fetchStockQuote(symbol: string, market: string): Promise<RealTimeQuoteData> {
  const quoteStore = useQuoteStore()
  const quote = await quoteStore.fetchQuote(symbol, market as 'SH' | 'SZ')
  
  // 将股票数据转换为通用格式
  return {
    symbol: quote.symbol || symbol,
    name: quote.name || '',
    market: quote.market || market,
    lastPrice: quote.last || 0,
    change: (quote.last || 0) - (quote.pre_close || 0),
    changePercent: quote.pre_close && quote.pre_close !== 0 
      ? (((quote.last || 0) - quote.pre_close) / quote.pre_close) * 100 
      : 0,
    volume: quote.volume || 0,
    turnover: quote.amount || 0,
    open: quote.open || 0,
    high: quote.high || 0,
    low: quote.low || 0,
    prevClose: quote.pre_close || 0,
    updateTime: quote.timestamp || new Date().toISOString()
  }
}