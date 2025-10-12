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
  getLatestTips(symbol: string, market: 'SH' | 'SZ') {
    return http.get(`/api/market/latest-tips`, { params: { symbol, market } })
  },
  getCompanyProfile(symbol: string, market: 'SH' | 'SZ') {
    return http.get(`/api/market/company-profile`, { params: { symbol, market } })
  },
  getCapitalStructure(symbol: string, market: 'SH' | 'SZ', limit: number = 5) {
    return http.get(`/api/market/capital-structure`, { params: { symbol, market, limit } })
  },
  getShareholders(symbol: string, market: 'SH' | 'SZ', limit: number = 1) {
    return http.get(`/api/market/shareholders`, { params: { symbol, market, limit } })
  },
  getCapitalOperations(symbol: string, market: 'SH' | 'SZ', limit: number = 1) {
    return http.get(`/api/market/capital-operations`, { params: { symbol, market, limit } })
  },
  getIndustryAnalysis(symbol: string, market: 'SH' | 'SZ', limit: number = 1) {
    return http.get(`/api/market/industry-analysis`, { params: { symbol, market, limit } })
  },
  getMarketOverview() {
    // 使用Promise.all同时获取深市和沪市数据，提高性能
    return Promise.all([
      http.get(`/api/market/list`, { params: { market: 'SZ' } }),
      http.get(`/api/market/list`, { params: { market: 'SH' } })
    ]).then(([szResponse, shResponse]) => {
      // 从响应中提取股票数量，使用count字段而不是items.length
      const szCount = szResponse.data?.count || 0;
      const shCount = shResponse.data?.count || 0;
      
      // 计算总成交量和总成交额
      let totalVolume = 0;
      let totalAmount = 0;
      
      // 这里我们简单地返回股票数量，实际的总成交量和总成交额需要其他API支持
      // 目前先返回0，后续可以根据实际需求调整
      return {
        szCount,
        shCount,
        totalVolume,
        totalAmount
      };
    });
  },
  getCompanyEvents(symbol: string, market: 'SH' | 'SZ', limit: number = 1) {
    return http.get(`/api/market/company-events`, { params: { symbol, market, limit } })
  },
  getMainFundsTracking(symbol: string, market: 'SH' | 'SZ', limit: number = 1) {
    return http.get(`/api/market/main-funds-tracking`, { params: { symbol, market, limit } })
  },
  getInstitutionalHoldings(symbol: string, market: 'SH' | 'SZ', limit: number = 1) {
    return http.get(`/api/market/institutional-holdings`, { params: { symbol, market, limit } })
  }
}

export type MarketApi = typeof marketApi