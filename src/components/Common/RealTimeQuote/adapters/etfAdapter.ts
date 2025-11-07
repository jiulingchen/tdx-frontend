import { serviceRegistry, SERVICE_KEYS, type IEtfQuoteApiService } from '@/core'
import type { RealTimeQuoteData } from '@/core/types/shared'

/**
 * ETF数据适配器
 */
export async function fetchEtfQuote(symbol: string, market: 'SH' | 'SZ'): Promise<RealTimeQuoteData> {
  try {
    // 根据ETF代码前缀自动推断市场参数（如果未提供）
    const correctMarket = market || getMarketFromSymbol(symbol)
    
    // 通过依赖注入获取ETF报价API服务，避免直接依赖
    const etfQuoteApiService = serviceRegistry.get<IEtfQuoteApiService>(SERVICE_KEYS.ETF_QUOTE_API)
    if (!etfQuoteApiService) {
      throw new Error('ETF报价API服务未注册')
    }
    const apiData = await etfQuoteApiService.fetchEtfQuote(symbol, correctMarket)
    
    // 检查API返回的数据是否为空
    if (!apiData || (typeof apiData === 'object' && Object.keys(apiData).length === 0)) {
      // 如果API返回null，可能是请求被取消，返回默认数据而不是抛出错误
      if (apiData === null) {
        return {
          symbol,
          name: '',
          market: correctMarket,
          lastPrice: 0,
          change: 0,
          changePercent: 0,
          volume: 0,
          turnover: 0,
          openPrice: 0,
          open: 0,
          high: 0,
          low: 0,
          prevClose: 0,
          updateTime: new Date().toISOString()
        }
      }
      throw new Error('获取ETF报价失败: API返回空数据')
    }
    
    // 处理不同格式的API响应
    const quoteData: any = apiData || {}
    
    // 计算基础价格数据，使用空值合并运算符处理null/undefined
    const lastPrice = parseFloat(String(quoteData?.lastPrice ?? quoteData?.last ?? 0))
    const prevClose = parseFloat(String(quoteData?.prevClose ?? quoteData?.pre_close ?? 0))
    
    // 计算涨跌额
    let change = 0
    if (quoteData?.change !== undefined && quoteData.change !== null) {
      change = parseFloat(String(quoteData.change))
    } else if (lastPrice && prevClose) {
      change = lastPrice - prevClose
    }
    
    // 计算涨跌幅
    let changePercent = 0
    if (quoteData?.changePercent !== undefined && quoteData.changePercent !== null) {
      changePercent = parseFloat(String(quoteData.changePercent))
    } else if (prevClose && prevClose !== 0) {
      changePercent = ((lastPrice - prevClose) / prevClose) * 100
    }
    
    // 确保我们有正确的数据格式
    const quote: RealTimeQuoteData = {
      symbol: quoteData?.symbol || symbol,
      name: quoteData?.name || '',
      market: quoteData?.market || correctMarket,
      lastPrice: lastPrice,
      change: change,
      changePercent: changePercent,
      volume: parseInt(String(quoteData?.volume ?? 0)),
      turnover: parseFloat(String(quoteData?.turnover ?? quoteData?.amount ?? 0)),
      openPrice: parseFloat(String(quoteData?.open ?? 0)),
      open: parseFloat(String(quoteData?.open ?? 0)),
      highPrice: parseFloat(String(quoteData?.high ?? 0)),
      high: parseFloat(String(quoteData?.high ?? 0)),
      lowPrice: parseFloat(String(quoteData?.low ?? 0)),
      low: parseFloat(String(quoteData?.low ?? 0)),
      preClosePrice: prevClose,
      prevClose: prevClose,
      updateTime: quoteData?.updateTime ?? quoteData?.timestamp ?? new Date().toISOString()
    }
    
    return quote
  } catch (error: any) {
    // 如果是取消错误，重新抛出
    if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
      throw error
    }
    // 其他错误统一处理
    throw new Error(`获取ETF报价失败: ${error?.message || error?.toString() || '未知错误'}`)
  }
}

// 根据ETF代码前缀推断市场参数
function getMarketFromSymbol(symbol: string): 'SH' | 'SZ' {
  if (!symbol) return 'SH'
  
  // 上交所ETF代码
  if (symbol.startsWith('510') || symbol.startsWith('511') || 
      symbol.startsWith('512') || symbol.startsWith('513') ||
      symbol.startsWith('515') || symbol.startsWith('516') ||
      symbol.startsWith('517') || symbol.startsWith('518') ||
      symbol.startsWith('588')) {
    return 'SH'
  }
  
  // 深交所ETF代码
  if (symbol.startsWith('159')) {
    return 'SZ'
  }
  
  // 默认返回上交所
  return 'SH'
}

export function adaptEtfQuote(quote: any, name?: string): RealTimeQuoteData {
  const lastPrice = quote.last || 0
  const prevClose = quote.pre_close || 0
  const change = quote.last && quote.pre_close ? quote.last - quote.pre_close : 0
  const changePercent = quote.last && quote.pre_close ? ((quote.last - quote.pre_close) / quote.pre_close) * 100 : 0
  
  return {
    symbol: quote.symbol,
    name: quote.name || name || '',
    market: quote.market,
    lastPrice,
    openPrice: quote.open,
    open: quote.open,
    highPrice: quote.high,
    high: quote.high,
    lowPrice: quote.low,
    low: quote.low,
    preClosePrice: prevClose,
    prevClose,
    volume: quote.volume || 0,
    turnover: quote.amount,
    change,
    changePercent,
    updateTime: quote.timestamp || new Date().toISOString()
  }
}