import type { Quote } from '@/modules/market/market'
import type { RealTimeQuoteData } from '../types'

/**
 * 股票市场数据适配器
 * 将Quote接口转换为RealTimeQuoteData接口
 */
export function adaptMarketQuote(quote: Quote): RealTimeQuoteData {
  return {
    symbol: quote.symbol,
    name: quote.name || '',
    market: quote.market,
    lastPrice: quote.last,
    change: quote.last - quote.pre_close,
    changePercent: quote.pre_close !== 0 
      ? ((quote.last - quote.pre_close) / quote.pre_close) * 100 
      : 0,
    volume: quote.volume,
    turnover: quote.amount,
    open: quote.open,
    high: quote.high,
    low: quote.low,
    prevClose: quote.pre_close,
    updateTime: quote.timestamp
  }
}