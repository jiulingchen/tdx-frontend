/**
 * 主力追踪相关类型定义
 */

// 主力资金流向数据类型
export interface MainFundsFlowData {
  // 主力净流入数据
  netInflow: {
    amount: string        // 净流入金额
    ratio: string         // 净流入比例
    trend: string         // 趋势描述
  }
  
  // 主力买入卖出数据
  buySellData: {
    buyAmount: string     // 买入金额
    sellAmount: string    // 卖出金额
    buyRatio: string      // 买入比例
    sellRatio: string     // 卖出比例
  }
  
  // 主力持仓变化
  positionChange: {
    changeAmount: string  // 持仓变化金额
    changeRatio: string   // 持仓变化比例
    direction: string     // 变化方向（增持/减持）
  }
}

// 汇总表格数据类型
interface SummaryTableData {
  dates: string[]                // 报告日期
  institutionCounts: string[]    // 机构数量
  totalHoldings: string[]        // 累计持有
  changes: string[]              // 较上期变化
  ratios: string[]               // 累计持仓比例
  fundHoldings: string[]         // 基金持股
  fundRatios: string[]           // 基金持仓比例
  latestInstitutionCount: string // 最新机构数量
  latestTotalHolding: string     // 最新总持有
}

// 明细表格数据类型
interface DetailsTableData {
  headers: string[]              // 表格头
  rows: any[][]                  // 表格行数据
}

// 主力机构持仓数据类型
export interface InstitutionalHoldingsData {
  institutions: Array<{
    name: string          // 机构名称
    shares: string        // 持股数量
    ratio: string         // 持股比例
    change: string        // 持股变化
    changeRatio: string   // 变化比例
    marketValue: string   // 持股市值
  }>
  totalInstitutionalRatio: string  // 机构总持股比例
  institutionalTrend: string       // 机构持仓趋势
  summaryData?: SummaryTableData | DetailsTableData
}

// 主力资金分布数据类型
export interface MainFundsDistributionData {
  // 按时间段分布
  timeDistribution: Array<{
    period: string        // 时间段
    inflow: string        // 流入金额
    outflow: string       // 流出金额
    netFlow: string       // 净流入
  }>
  
  // 按价格区间分布
  priceDistribution: Array<{
    priceRange: string    // 价格区间
    volume: string        // 成交量
    amount: string        // 成交金额
    ratio: string         // 占比
  }>
}

// 北向资金持股明细数据类型
export interface NorthboundFundsData {
  funds: Array<{
    name: string          // 资金名称
    shares: string        // 持股数量
    ratio: string         // 持股比例
    change: string        // 持股变化
    changeRatio: string   // 变化比例
    marketValue: string   // 持股市值
  }>
  totalShares: string    // 总持股数量
  totalRatio: string     // 总持股比例
  summaryData?: {        // 汇总表格数据
    dataRows: Array<{
      date: string
      shares: string
      ratio: string
      changeShares: string
      changeRatio: string
      stockPrice: string
      volume: string
    }>
    latestShares: string
    latestRatio: string
    latestChangeShares: string
    latestChangeRatio: string
    latestStockPrice: string
    latestVolume: string
  }
}

// 主力追踪完整数据类型
export interface MainFundsTrackingData {
  fundsFlow: MainFundsFlowData | null
  institutionalHoldings: InstitutionalHoldingsData | null
  fundsDistribution: MainFundsDistributionData | null
  northboundFunds: NorthboundFundsData | null
  updateTime: string      // 数据更新时间
  summary: string         // 主力追踪总结
}

// 主力追踪组件Props类型
export interface MainFundsTrackingProps {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}

