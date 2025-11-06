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
} as const

