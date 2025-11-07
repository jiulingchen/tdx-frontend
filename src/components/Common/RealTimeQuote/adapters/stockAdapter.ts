import { serviceRegistry, SERVICE_KEYS, type IStockQuoteApiService } from '@/core'
import type { RealTimeQuoteData } from '../types'

/**
 * 股票数据适配器
 */
export async function fetchStockQuote(symbol: string, market: string): Promise<RealTimeQuoteData> {
  // 通过依赖注入获取股票报价API服务，避免直接依赖
  const stockQuoteApiService = serviceRegistry.get<IStockQuoteApiService>(SERVICE_KEYS.STOCK_QUOTE_API)
  if (!stockQuoteApiService) {
    throw new Error('股票报价API服务未注册')
  }
  const quote = await stockQuoteApiService.fetchQuote(symbol, market as 'SH' | 'SZ')
  
  // 尝试从 stockList 获取股票名称（如果后端没有返回name）
  let stockName = ''
  if (!quote.name) {
    const stockList = await stockQuoteApiService.getStockList()
    const stock = stockList.find(item => item.symbol === symbol && item.market === market)
    if (stock) {
      stockName = stock.name
    }
  }
  
  // 将股票数据转换为通用格式
  return {
    symbol: quote.symbol || symbol,
    name: quote.name || stockName || '', // 优先使用后端返回的名称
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