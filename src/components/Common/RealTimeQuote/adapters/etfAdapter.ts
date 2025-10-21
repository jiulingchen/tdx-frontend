import type { RealTimeQuoteData } from '../types'

/**
 * ETF数据适配器（占位符，待实现）
 */
export async function fetchEtfQuote(symbol: string, market: string): Promise<RealTimeQuoteData> {
  // TODO: 实现ETF数据获取逻辑
  // 目前返回模拟数据
  return {
    symbol,
    name: `ETF-${symbol}`,
    market,
    lastPrice: 0,
    change: 0,
    changePercent: 0,
    volume: 0,
    turnover: 0,
    open: 0,
    high: 0,
    low: 0,
    prevClose: 0,
    updateTime: new Date().toISOString()
  }
}