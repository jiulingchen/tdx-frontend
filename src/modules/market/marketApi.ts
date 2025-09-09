import http from '../../api/http'

export const marketApi = {
  getQuote(symbol: string) {
    return http.get(`/api/market/quote`, { params: { symbol } })
  },
  getBars(params: { symbol: string; limit?: number }) {
    return http.get(`/api/market/bars`, { params })
  },
  getRealtimeBars(params: { symbol: string; limit?: number }) {
    return http.get(`/api/market/realtime_bars`, { params })
  },
  listStocks(market: 'SH' | 'SZ', limit?: number) {
    const params: any = { market }
    if (limit) params.limit = limit
    return http.get(`/api/market/list`, { params })
  },
  getMarketOverview() {
    return http.get(`/api/market/overview`)
  }
}

export type MarketApi = typeof marketApi