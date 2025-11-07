/**
 * 报价API服务适配器
 * 将模块API服务适配为接口，实现解耦
 */

import type { IEtfQuoteApiService, ICbQuoteApiService, IStockQuoteApiService } from '../interfaces/IQuoteApiService'

/**
 * ETF报价API服务适配器
 */
export class EtfQuoteApiServiceAdapter implements IEtfQuoteApiService {
  private service: any

  constructor(service: any) {
    this.service = service
  }

  async fetchEtfQuote(symbol: string, market: 'SH' | 'SZ'): Promise<any> {
    return await this.service.fetchEtfQuote(symbol, market)
  }
}

/**
 * CB报价API服务适配器
 */
export class CbQuoteApiServiceAdapter implements ICbQuoteApiService {
  private service: any

  constructor(service: any) {
    this.service = service
  }

  async getQuote(params: { symbol: string; market: 'SH' | 'SZ' }): Promise<{ success: boolean; data?: any; message?: string }> {
    return await this.service.quote.getQuote(params)
  }
}

/**
 * 股票报价API服务适配器
 */
export class StockQuoteApiServiceAdapter implements IStockQuoteApiService {
  private quoteStore: any
  private stockListStore: any

  constructor(quoteStore: any, stockListStore: any) {
    this.quoteStore = quoteStore
    this.stockListStore = stockListStore
  }

  async fetchQuote(symbol: string, market: 'SH' | 'SZ'): Promise<any> {
    return await this.quoteStore.fetchQuote(symbol, market)
  }

  async getStockList(): Promise<any[]> {
    return this.stockListStore.stockList || []
  }
}

