/**
 * 可转债数据服务类型定义
 */

// 基础查询参数
export interface CbQueryParams {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}

// 可转债基础信息
export interface ConvertibleBondBasicInfo {
  // 基本信息
  symbol: string                    // 转债代码
  name: string                      // 转债名称
  underlyingSymbol: string          // 正股代码
  underlyingName: string            // 正股名称
  market: 'SH' | 'SZ'              // 交易市场
  
  // 发行信息
  issueDate: string                 // 发行日期
  maturityDate: string              // 到期日期
  issuePrice: number                // 发行价格
  faceValue: number                 // 面值
  issueAmount: number               // 发行规模(亿元)
  
  // 转股信息
  conversionPrice: number           // 转股价格
  conversionRatio: number           // 转股比例
  conversionStartDate: string       // 转股起始日
  conversionEndDate: string         // 转股截止日
  
  // 评级信息
  creditRating: string              // 信用评级
  ratingAgency: string              // 评级机构
  ratingDate: string                // 评级日期
}

// 可转债行情数据
export interface ConvertibleBondQuote {
  // 基础行情
  symbol: string                    // 转债代码
  name: string                      // 转债名称
  market: 'SH' | 'SZ'              // 交易市场
  lastPrice: number                 // 最新价
  change: number                    // 涨跌额
  changePercent: number             // 涨跌幅
  
  // 交易数据
  volume: number                    // 成交量
  turnover: number                  // 成交额
  open: number                      // 开盘价
  high: number                      // 最高价
  low: number                       // 最低价
  prevClose: number                 // 昨收价
  
  // 可转债特有数据
  conversionPremium: number         // 转股溢价率
  bondYield: number                 // 债券收益率
  impliedVolatility: number         // 隐含波动率
  underlyingPrice: number           // 正股价格
  underlyingChange: number          // 正股涨跌额
  underlyingChangePercent: number   // 正股涨跌幅
  
  // 时间戳
  updateTime: string                // 更新时间
}

// API返回的数据结构
export interface CbQuoteApiResponse {
  symbol: string
  market: 'SH' | 'SZ'
  name: string
  last: string
  open: string
  high: string
  low: string
  pre_close: string
  volume: string
  amount: string
  timestamp: string
}

// 转股条款
export interface ConversionTerms {
  symbol: string                    // 转债代码
  conversionPrice: number           // 转股价格
  conversionRatio: number           // 转股比例
  conversionStartDate: string       // 转股起始日
  conversionEndDate: string         // 转股截止日
  
  // 转股价格调整条款
  priceAdjustmentClauses: PriceAdjustmentClause[]
  
  // 转股限制
  conversionRestrictions: string[]   // 转股限制条件
}

// 转股价格调整条款
export interface PriceAdjustmentClause {
  trigger: string                   // 触发条件
  adjustment: string                // 调整方式
  effectiveDate: string             // 生效日期
  description: string               // 条款描述
}

// 赎回条款
export interface CallTerms {
  symbol: string                    // 转债代码
  
  // 有条件赎回
  conditionalCall: ConditionalCallTerms
  
  // 到期赎回
  maturityCall: MaturityCallTerms
}

// 有条件赎回条款
export interface ConditionalCallTerms {
  triggerPrice: number              // 触发价格
  triggerCondition: string          // 触发条件
  callPrice: number                 // 赎回价格
  callStartDate: string             // 赎回起始日
  callEndDate: string               // 赎回截止日
  noticeDays: number                // 公告天数
}

// 到期赎回条款
export interface MaturityCallTerms {
  callPrice: number                 // 赎回价格
  callDate: string                  // 赎回日期
  description: string               // 条款描述
}

// 回售条款
export interface PutTerms {
  symbol: string                    // 转债代码
  
  // 有条件回售
  conditionalPut: ConditionalPutTerms
  
  // 到期回售
  maturityPut: MaturityPutTerms
}

// 有条件回售条款
export interface ConditionalPutTerms {
  triggerPrice: number              // 触发价格
  triggerCondition: string          // 触发条件
  putPrice: number                  // 回售价格
  putStartDate: string              // 回售起始日
  putEndDate: string                // 回售截止日
  noticeDays: number                // 公告天数
}

// 到期回售条款
export interface MaturityPutTerms {
  putPrice: number                  // 回售价格
  putDate: string                   // 回售日期
  description: string               // 条款描述
}

// 可转债完整数据
export interface ConvertibleBondData {
  basicInfo: ConvertibleBondBasicInfo
  quote: ConvertibleBondQuote
  conversionTerms: ConversionTerms
  callTerms: CallTerms
  putTerms: PutTerms
}

// 可转债列表项（API返回的实际数据格式）
export interface ConvertibleBondListItem {
  symbol: string
  name: string
  market: 'SH' | 'SZ'
  issue_date: string
  list_date: string
  issue_scale: string
  credit_rating: string
  underlyingSymbol?: string
  underlyingName?: string
  lastPrice?: number
  changePercent?: number
  conversionPremium?: number
  bondYield?: number
  volume?: number
  updateTime?: string
}

// 可转债筛选条件
export interface CbFilterConditions {
  market?: 'SH' | 'SZ'      // 市场筛选
  conversionPremiumRange?: [number, number]  // 转股溢价率范围
  bondYieldRange?: [number, number]          // 债券收益率范围
  volumeRange?: [number, number]             // 成交量范围
  maturityRange?: [string, string]           // 到期日范围
  creditRating?: string[]                    // 信用评级筛选
}

// 可转债排序选项
export interface CbSortOptions {
  field: 'lastPrice' | 'changePercent' | 'conversionPremium' | 'bondYield' | 'volume' | 'maturityDate'
  order: 'asc' | 'desc'
}

// 可转债分页参数
export interface CbPaginationParams {
  page: number
  size: number
  sort?: CbSortOptions
  filter?: CbFilterConditions
}

// 可转债分页响应
export interface CbPaginationResponse {
  items: ConvertibleBondListItem[]
  total?: number
  count?: number
  page: number
  size: number
  hasMore: boolean
}

// 可转债历史数据
export interface CbHistoricalData {
  symbol: string
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
  turnover: number
  conversionPremium: number
  bondYield: number
}

// 可转债组件Props
export interface CbComponentProps {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}

// 可转债API响应
export interface CbApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
  code?: number
}

// 可转债错误类型
export interface CbError {
  code: string
  message: string
  details?: any
}

// 可转债性能监控指标
export interface CbPerformanceMetrics {
  fetchTime: number
  parseTime: number
  renderTime: number
  cacheHitRate: number
  errorRate: number
}