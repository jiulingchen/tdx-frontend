import http from '../../api/http'

export const marketApi = {
  getShareholders(symbol: string, market: 'SH' | 'SZ', limit: number = 1) {
    return http.get(`/api/market/shareholders`, { params: { symbol, market, limit } })
  },
  getQuote(symbol: string, market: 'SH' | 'SZ') {
    return http.get(`/api/market/quote`, { params: { symbol, market } })
  },
  getKline(symbol: string, market: 'SH' | 'SZ', period: string = 'day', limit: number = 200) {
    return http.get(`/api/market/kline`, { params: { symbol, market, period, limit } })
  },
  getBars(symbol: string, market: 'SH' | 'SZ', period: string = 'day', limit: number = 200, adjust: 'none' | 'qfq' | 'hfq' = 'none') {
    return http.get(`/api/market/bars`, { params: { symbol, market, period, limit, adjust } })
  },
  getRealtimeBars(symbol: string, market: 'SH' | 'SZ', period: string = '1m', limit: number = 100, adjust: 'none' | 'qfq' | 'hfq' = 'none') {
    return http.get(`/api/market/realtime-bars`, { params: { symbol, market, period, limit, adjust } })
  },
  getLatestTips(symbol: string, market: 'SH' | 'SZ', limit: number = 1) {
    return http.get(`/api/market/latest-tips`, { params: { symbol, market, limit } })
  },
  getIndustryAnalysis(symbol: string, market: 'SH' | 'SZ', limit: number = 1) {
    return http.get(`/api/market/industry-analysis`, { params: { symbol, market, limit } })
  },
  getMarketOverview() {
    // Use a more robust approach with individual requests and better error handling
    const fetchMarketData = async (market: 'SZ' | 'SH') => {
      try {
        const response = await http.get(`/api/market/list`, { 
          params: { market },
          timeout: 30000 // Increased timeout to 30 seconds
        });
        return response.data?.count || 0;
      } catch (error: any) {
        // Check if it's a cancellation error, if so re-throw it to be handled upstream
        if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
          throw error;
        }
        
        // Log the error but don't fail the entire operation for other errors
        console.warn(`获取${market}市场数据失败:`, error?.message || '未知错误');
        return 0; // Return 0 as fallback
      }
    };

    // Fetch both markets independently to avoid Promise.all failure
    return Promise.all([
      fetchMarketData('SZ'),
      fetchMarketData('SH')
    ]).then(([szCount, shCount]) => {
      return {
        szCount,
        shCount,
        totalVolume: 0,
        totalAmount: 0
      };
    }).catch((error: any) => {
      // Check if it's a cancellation error, if so re-throw it to be handled upstream
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error;
      }
      
      // For other errors, provide a fallback response
      console.error('获取市场概览数据失败:', error);
      return {
        szCount: 0,
        shCount: 0,
        totalVolume: 0,
        totalAmount: 0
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
  },
  getMultiMarketOhlcv(symbol: string, limit: number = 200) {
    return http.get(`/api/multi-market/ohlcv`, { params: { symbol, limit } })
  },
  getStockList(market?: 'SZ' | 'SH', limit?: number) {
    return http.get(`/api/market/list`, { params: { market, limit } })
  },
  getStockListPaged(market?: 'SZ' | 'SH', page: number = 1, size: number = 100, sortBy?: string) {
    return http.get(`/api/market/list-paged`, { params: { market, page, size, sort_by: sortBy } })
  }
}

export type MarketApi = typeof marketApi