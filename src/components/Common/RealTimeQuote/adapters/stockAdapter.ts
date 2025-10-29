import { useQuoteStore } from '@/modules/market/quoteStore'
import { useStockListStore } from '@/modules/market/stockListStore'
import type { RealTimeQuoteData } from '../types'

/**
 * 股票数据适配器
 */
export async function fetchStockQuote(symbol: string, market: string): Promise<RealTimeQuoteData> {
  const quoteStore = useQuoteStore()
  const stockListStore = useStockListStore()
  const quote = await quoteStore.fetchQuote(symbol, market as 'SH' | 'SZ')
  
  // 尝试从 stockList 获取股票名称（如果后端没有返回name）
  let stockName = ''
  if (!quote.name) {
    const stock = stockListStore.stockList.find(item => item.symbol === symbol && item.market === market)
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