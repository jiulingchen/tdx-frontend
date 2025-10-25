import type { Schemas } from '@/types/generated/api-types'
import type { RealTimeQuoteData } from '../types'

// 使用API生成的Quote类型
type Quote = Schemas.Quote

/**
 * 股票市场数据适配器
 * 将Quote接口转换为RealTimeQuoteData接口
 */
export function adaptMarketQuote(quote: Quote, name?: string): RealTimeQuoteData {
  return {
    symbol: quote.symbol,
    name: name || '', // 使用传入的名称，如果没有则保持空字符串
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