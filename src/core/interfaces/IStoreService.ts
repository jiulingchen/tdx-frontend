/**
 * Store服务接口
 * 定义统一的Store服务接口，实现解耦
 */

export interface IStockListStore {
  fetchStockListPaged(
    market: 'SH' | 'SZ',
    page: number,
    size: number,
    keyword?: string
  ): Promise<{ items: any[]; total: number }>
  clearAll(): void
}

export interface IBarStore {
  fetchBars(
    symbol: string,
    market: 'SH' | 'SZ',
    period: string,
    limit: number,
    adjust?: 'none' | 'qfq' | 'hfq'
  ): Promise<{ bars: any[]; name?: string }>
}

