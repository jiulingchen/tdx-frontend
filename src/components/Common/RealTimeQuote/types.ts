/**
 * 通用实时报价数据接口
 */
export interface RealTimeQuoteData {
  // 基础信息
  symbol: string                    // 代码
  name?: string                     // 名称（改为可选）
  market: string                   // 市场
  
  // 价格信息
  lastPrice: number                // 最新价
  change: number                   // 涨跌额
  changePercent: number            // 涨跌幅
  
  // 交易数据
  volume: number                   // 成交量
  turnover: number                 // 成交额
  open: number                     // 开盘价
  high: number                     // 最高价
  low: number                      // 最低价
  prevClose: number                // 昨收价
  
  // 时间戳
  updateTime: string               // 更新时间
}

/**
 * 通用实时报价组件Props
 */
export interface RealTimeQuoteProps {
  symbol?: string
  market?: string
  quote?: RealTimeQuoteData
  autoRefreshInterval?: number
  showRefreshControls?: boolean
  priceDecimals?: number
  fetchData?: (symbol: string, market: string) => Promise<RealTimeQuoteData>
  isEtfMode?: boolean              // ETF模式标志
  isCbMode?: boolean               // 可转债模式标志
}