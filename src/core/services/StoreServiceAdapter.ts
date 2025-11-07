/**
 * Store服务适配器
 * 将Pinia Store适配为服务接口，实现解耦
 */

import type { IStockListStore, IBarStore } from '../interfaces/IStoreService'
import type { SERVICE_KEYS } from '../constants/ServiceKeys'

/**
 * StockListStore适配器
 * 将Pinia Store适配为IStockListStore接口
 */
export class StockListStoreAdapter implements IStockListStore {
  private store: any

  constructor(store: any) {
    this.store = store
  }

  async fetchStockListPaged(
    market: 'SH' | 'SZ',
    page: number,
    size: number,
    keyword?: string
  ): Promise<{ items: any[]; total: number }> {
    return await this.store.fetchStockListPaged(market, page, size, keyword)
  }

  clearAll(): void {
    this.store.clearAll()
  }
}

/**
 * BarStore适配器
 * 将Pinia Store适配为IBarStore接口
 */
export class BarStoreAdapter implements IBarStore {
  private store: any

  constructor(store: any) {
    this.store = store
  }

  async fetchBars(
    symbol: string,
    market: 'SH' | 'SZ',
    period: string,
    limit: number,
    adjust?: 'none' | 'qfq' | 'hfq'
  ): Promise<{ bars: any[]; name?: string }> {
    return await this.store.fetchBars(symbol, market, period, limit, adjust)
  }
}

