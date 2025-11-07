/**
 * 报价API服务接口
 * 定义统一的报价API服务接口，实现解耦
 */

export interface IEtfQuoteApiService {
  fetchEtfQuote(symbol: string, market: 'SH' | 'SZ'): Promise<any>
}

export interface ICbQuoteApiService {
  getQuote(params: { symbol: string; market: 'SH' | 'SZ' }): Promise<{ success: boolean; data?: any; message?: string }>
}

export interface IStockQuoteApiService {
  fetchQuote(symbol: string, market: 'SH' | 'SZ'): Promise<any>
  getStockList(): Promise<any[]>
}

