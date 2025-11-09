/**
 * 可转债数据解析器
 * 解析从API获取的原始数据，转换为前端可用的格式
 */
import type {
  ConvertibleBondData,
  ConvertibleBondBasicInfo,
  ConvertibleBondQuote,
  ConversionTerms,
  CallTerms,
  PutTerms,
  PriceAdjustmentClause,
  ConditionalCallTerms,
  MaturityCallTerms,
  ConditionalPutTerms,
  MaturityPutTerms,
  CbHistoricalData
} from '../types/cbTypes'

/**
 * 解析可转债基础信息
 */
export function parseCbBasicInfo(rawData: any): ConvertibleBondBasicInfo {
  return {
    // 基本信息
    symbol: rawData.symbol || '',
    name: rawData.name || '',
    underlyingSymbol: rawData.underlying_symbol || '',
    underlyingName: rawData.underlying_name || '',
    market: rawData.market || 'SZ',
    
    // 发行信息
    issueDate: rawData.issue_date || '',
    maturityDate: rawData.maturity_date || '',
    issuePrice: parseFloat(rawData.issue_price) || 0,
    faceValue: parseFloat(rawData.face_value) || 100,
    issueAmount: parseFloat(rawData.issue_amount) || 0,
    
    // 转股信息
    conversionPrice: parseFloat(rawData.conversion_price) || 0,
    conversionRatio: parseFloat(rawData.conversion_ratio) || 0,
    conversionStartDate: rawData.conversion_start_date || '',
    conversionEndDate: rawData.conversion_end_date || '',
    
    // 评级信息
    creditRating: rawData.credit_rating || '',
    ratingAgency: rawData.rating_agency || '',
    ratingDate: rawData.rating_date || ''
  }
}

/**
 * 解析可转债行情数据
 * 支持多种字段名格式：下划线格式（last_price）、驼峰格式（lastPrice）、直接格式（last）
 */
export function parseCbQuote(rawData: any): ConvertibleBondQuote {
  // 辅助函数：获取数值，支持多种字段名
  const getNumber = (fields: string[], defaultValue = 0): number => {
    for (const field of fields) {
      if (rawData[field] !== undefined && rawData[field] !== null) {
        const value = parseFloat(rawData[field])
        if (!isNaN(value)) {
          return value
        }
      }
    }
    return defaultValue
  }
  
  // 辅助函数：获取字符串
  const getString = (fields: string[], defaultValue = ''): string => {
    for (const field of fields) {
      if (rawData[field] !== undefined && rawData[field] !== null) {
        return String(rawData[field]).trim() || defaultValue
      }
    }
    return defaultValue
  }
  
  // 计算涨跌额和涨跌幅（如果未提供）
  const lastPrice = getNumber(['lastPrice', 'last_price', 'last'], 0)
  const prevClose = getNumber(['prevClose', 'prev_close', 'pre_close', 'preClose'], 0)
  let change = getNumber(['change', 'changeAmount'], 0)
  let changePercent = getNumber(['changePercent', 'change_percent', 'change_percentage'], 0)
  
  // 如果涨跌额或涨跌幅未提供，则计算
  if (change === 0 && lastPrice > 0 && prevClose > 0) {
    change = lastPrice - prevClose
  }
  if (changePercent === 0 && lastPrice > 0 && prevClose > 0) {
    changePercent = ((lastPrice - prevClose) / prevClose) * 100
  }
  
  return {
    // 基础行情
    symbol: getString(['symbol'], ''),
    name: getString(['name'], ''),
    market: (getString(['market'], 'SZ') as 'SH' | 'SZ') || 'SZ',
    lastPrice: lastPrice,
    change: change,
    changePercent: changePercent,
    volume: getNumber(['volume'], 0),
    turnover: getNumber(['turnover', 'amount'], 0), // 支持 turnover 和 amount
    
    // 价格信息
    open: getNumber(['open'], 0),
    high: getNumber(['high'], 0),
    low: getNumber(['low'], 0),
    prevClose: prevClose,
    
    // 转债特有指标
    conversionPremium: getNumber(['conversionPremium', 'conversion_premium'], 0),
    bondYield: getNumber(['bondYield', 'bond_yield'], 0),
    impliedVolatility: getNumber(['impliedVolatility', 'implied_volatility'], 0),
    
    // 正股信息
    underlyingPrice: getNumber(['underlyingPrice', 'underlying_price'], 0),
    underlyingChange: getNumber(['underlyingChange', 'underlying_change'], 0),
    underlyingChangePercent: getNumber(['underlyingChangePercent', 'underlying_change_percent'], 0),
    
    // 时间信息
    updateTime: getString(['updateTime', 'update_time', 'timestamp', 'time'], '')
  }
}

/**
 * 解析转股价格调整条款
 */
function parsePriceAdjustmentClauses(rawClauses: any[]): PriceAdjustmentClause[] {
  if (!Array.isArray(rawClauses)) return []
  
  return rawClauses.map(clause => ({
    trigger: clause.trigger || '',
    adjustment: clause.adjustment || '',
    effectiveDate: clause.effective_date || '',
    description: clause.description || ''
  }))
}

/**
 * 解析转股条款
 */
export function parseConversionTerms(rawData: any): ConversionTerms {
  return {
    symbol: rawData.symbol || '',
    conversionPrice: parseFloat(rawData.conversion_price) || 0,
    conversionRatio: parseFloat(rawData.conversion_ratio) || 0,
    conversionStartDate: rawData.conversion_start_date || '',
    conversionEndDate: rawData.conversion_end_date || '',
    
    // 转股价格调整条款
    priceAdjustmentClauses: parsePriceAdjustmentClauses(rawData.price_adjustment_clauses || []),
    
    // 转股限制
    conversionRestrictions: rawData.conversion_restrictions || []
  }
}

/**
 * 解析有条件赎回条款
 */
function parseConditionalCallTerms(rawData: any): ConditionalCallTerms {
  return {
    triggerPrice: parseFloat(rawData.trigger_price) || 0,
    triggerCondition: rawData.trigger_condition || '',
    callPrice: parseFloat(rawData.call_price) || 0,
    callStartDate: rawData.call_start_date || '',
    callEndDate: rawData.call_end_date || '',
    noticeDays: parseInt(rawData.notice_days) || 0
  }
}

/**
 * 解析到期赎回条款
 */
function parseMaturityCallTerms(rawData: any): MaturityCallTerms {
  return {
    callPrice: parseFloat(rawData.call_price) || 0,
    callDate: rawData.call_date || '',
    description: rawData.description || ''
  }
}

/**
 * 解析赎回条款
 */
export function parseCallTerms(rawData: any): CallTerms {
  return {
    symbol: rawData.symbol || '',
    
    // 有条件赎回
    conditionalCall: parseConditionalCallTerms(rawData.conditional_call || {}),
    
    // 到期赎回
    maturityCall: parseMaturityCallTerms(rawData.maturity_call || {})
  }
}

/**
 * 解析有条件回售条款
 */
function parseConditionalPutTerms(rawData: any): ConditionalPutTerms {
  return {
    triggerPrice: parseFloat(rawData.trigger_price) || 0,
    triggerCondition: rawData.trigger_condition || '',
    putPrice: parseFloat(rawData.put_price) || 0,
    putStartDate: rawData.put_start_date || '',
    putEndDate: rawData.put_end_date || '',
    noticeDays: parseInt(rawData.notice_days) || 0
  }
}

/**
 * 解析到期回售条款
 */
function parseMaturityPutTerms(rawData: any): MaturityPutTerms {
  return {
    putPrice: parseFloat(rawData.put_price) || 0,
    putDate: rawData.put_date || '',
    description: rawData.description || ''
  }
}

/**
 * 解析回售条款
 */
export function parsePutTerms(rawData: any): PutTerms {
  return {
    symbol: rawData.symbol || '',
    
    // 有条件回售
    conditionalPut: parseConditionalPutTerms(rawData.conditional_put || {}),
    
    // 到期回售
    maturityPut: parseMaturityPutTerms(rawData.maturity_put || {})
  }
}

/**
 * 解析可转债完整数据
 */
export function parseCbData(rawData: any): ConvertibleBondData {
  return {
    basicInfo: parseCbBasicInfo(rawData.basic_info || {}),
    quote: parseCbQuote(rawData.quote || {}),
    conversionTerms: parseConversionTerms(rawData.conversion_terms || {}),
    callTerms: parseCallTerms(rawData.call_terms || {}),
    putTerms: parsePutTerms(rawData.put_terms || {})
  }
}

/**
 * 解析可转债历史数据
 */
export function parseCbHistoricalData(rawData: any[]): CbHistoricalData[] {
  if (!Array.isArray(rawData)) return []
  
  return rawData.map(item => ({
    symbol: item.symbol || '',
    date: item.date || '',
    open: parseFloat(item.open) || 0,
    high: parseFloat(item.high) || 0,
    low: parseFloat(item.low) || 0,
    close: parseFloat(item.close) || 0,
    volume: parseFloat(item.volume) || 0,
    turnover: parseFloat(item.turnover) || 0,
    conversionPremium: parseFloat(item.conversion_premium) || 0,
    bondYield: parseFloat(item.bond_yield) || 0
  }))
}

/**
 * 解析可转债列表数据
 */
export function parseCbListData(rawData: any[]): any[] {
  if (!Array.isArray(rawData)) return []
  
  return rawData.map(item => ({
    symbol: item.symbol || '',
    name: item.name || '',
    underlyingSymbol: item.underlying_symbol || '',
    underlyingName: item.underlying_name || '',
    lastPrice: parseFloat(item.last_price) || 0,
    changePercent: parseFloat(item.change_percent) || 0,
    conversionPremium: parseFloat(item.conversion_premium) || 0,
    bondYield: parseFloat(item.bond_yield) || 0,
    volume: parseFloat(item.volume) || 0,
    updateTime: item.update_time || ''
  }))
}

/**
 * 解析市场概览数据
 */
export function parseMarketOverview(rawData: any): any {
  return {
    totalCount: parseInt(rawData.total_count) || 0,
    marketDistribution: rawData.market_distribution || [],
    avgConversionPremium: parseFloat(rawData.avg_conversion_premium) || 0,
    avgBondYield: parseFloat(rawData.avg_bond_yield) || 0,
    topGainers: parseCbListData(rawData.top_gainers || []),
    topLosers: parseCbListData(rawData.top_losers || [])
  }
}

/**
 * 数据验证和清理
 */
export function validateAndCleanCbData(data: any): any {
  // 清理空值和无效数据
  const cleaned = { ...data }
  
  // 清理数值字段
  const numericFields = [
    'issuePrice', 'faceValue', 'issueAmount', 'conversionPrice', 'conversionRatio',
    'lastPrice', 'change', 'changePercent', 'volume', 'turnover',
    'open', 'high', 'low', 'prevClose', 'conversionPremium', 'bondYield',
    'impliedVolatility', 'underlyingPrice', 'underlyingChange', 'underlyingChangePercent'
  ]
  
  numericFields.forEach(field => {
    if (cleaned[field] !== undefined && cleaned[field] !== null) {
      const num = parseFloat(cleaned[field])
      cleaned[field] = isNaN(num) ? 0 : num
    }
  })
  
  // 清理字符串字段
  const stringFields = [
    'symbol', 'name', 'underlyingSymbol', 'underlyingName', 'market',
    'issueDate', 'maturityDate', 'conversionStartDate', 'conversionEndDate',
    'creditRating', 'ratingAgency', 'ratingDate', 'updateTime'
  ]
  
  stringFields.forEach(field => {
    if (cleaned[field] !== undefined && cleaned[field] !== null) {
      cleaned[field] = String(cleaned[field]).trim()
    }
  })
  
  return cleaned
}

/**
 * 格式化数值显示
 */
export function formatCbNumber(value: number, type: 'price' | 'percent' | 'volume' | 'amount' = 'price'): string {
  if (isNaN(value) || value === null || value === undefined) return '-'
  
  switch (type) {
    case 'price':
      return value.toFixed(2)
    case 'percent':
      return `${value.toFixed(2)}%`
    case 'volume':
      if (value >= 100000000) {
        return `${(value / 100000000).toFixed(2)}亿`
      } else if (value >= 10000) {
        return `${(value / 10000).toFixed(2)}万`
      }
      return value.toFixed(0)
    case 'amount':
      if (value >= 100000000) {
        return `${(value / 100000000).toFixed(2)}亿元`
      } else if (value >= 10000) {
        return `${(value / 10000).toFixed(2)}万元`
      }
      return `${value.toFixed(2)}元`
    default:
      return value.toString()
  }
}

/**
 * 计算转股溢价率
 */
export function calculateConversionPremium(
  cbPrice: number,
  underlyingPrice: number,
  conversionPrice: number
): number {
  if (!cbPrice || !underlyingPrice || !conversionPrice) return 0
  
  const conversionValue = (underlyingPrice / conversionPrice) * 100
  return ((cbPrice - conversionValue) / conversionValue) * 100
}

/**
 * 计算债券收益率
 */
export function calculateBondYield(
  cbPrice: number,
  faceValue: number,
  couponRate: number,
  yearsToMaturity: number
): number {
  if (!cbPrice || !faceValue || !couponRate || !yearsToMaturity) return 0
  
  // 简化的债券收益率计算
  const annualCoupon = faceValue * (couponRate / 100)
  const priceDiff = faceValue - cbPrice
  const totalReturn = annualCoupon + (priceDiff / yearsToMaturity)
  
  return (totalReturn / cbPrice) * 100
}

