/**
 * 服务标识符常量
 * 用于依赖注入时标识服务
 */

// WebSocket服务标识符
export const SERVICE_KEYS = {
  // Market WebSocket服务
  MARKET_WEBSOCKET: Symbol('MarketWebSocketService'),
  BATCH_QUOTES_WEBSOCKET: Symbol('BatchQuotesWebSocketService'),
  
  // CB WebSocket服务
  CB_WEBSOCKET: Symbol('CbWebSocketService'),
  CB_BATCH_QUOTES_WEBSOCKET: Symbol('CbBatchQuotesWebSocketService'),
  
  // ETF WebSocket服务
  ETF_WEBSOCKET: Symbol('EtfWebSocketService'),
  
  // API服务
  MARKET_API: Symbol('MarketApi'),
  FACTOR_API: Symbol('FactorApi'),
  STRATEGY_API: Symbol('StrategyApi'),
  PORTFOLIO_API: Symbol('PortfolioApi'),
  TOOLBOX_API: Symbol('ToolboxApi'),
  
  // Store服务
  STOCK_LIST_STORE: Symbol('StockListStore'),
  BAR_STORE: Symbol('BarStore'),
  
  // Realtime服务
  REALTIME_BARS_WS: Symbol('RealtimeBarsWsService'),
  ETF_REALTIME_BARS_WS: Symbol('EtfRealtimeBarsWsService'),
  CB_REALTIME_BARS_WS: Symbol('CbRealtimeBarsWsService'),
  
  // Quote API服务
  ETF_QUOTE_API: Symbol('EtfQuoteApiService'),
  CB_QUOTE_API: Symbol('CbQuoteApiService'),
  STOCK_QUOTE_API: Symbol('StockQuoteApiService'),
  
  // WebSocket API服务
  MARKET_WS_API: Symbol('MarketWsApiService'),
  ETF_WS_API: Symbol('EtfWsApiService'),
  CB_WS_API: Symbol('CbWsApiService'),
  
  // CB API服务
  CB_API: Symbol('CbApiService'),
  
  // 批量报价WebSocket API服务
  BATCH_QUOTES_WS_API: Symbol('BatchQuotesWsApiService'),
  CB_BATCH_QUOTES_WS_API: Symbol('CbBatchQuotesWsApiService'),
  ETF_BATCH_QUOTES_WS_API: Symbol('EtfBatchQuotesWsApiService'),
} as const

