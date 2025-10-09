// 行业地位相关类型定义

// 公司行情数据
export interface CompanyMarketData {
  rank: number
  code: string
  name: string
  change5d: number      // 5日涨跌幅(%)
  change20d: number     // 20日涨跌幅(%)
  change60d: number     // 60日涨跌幅(%)
  change120d: number    // 120日涨跌幅(%)
  peRatio: number       // 市盈率(TTM)
}

// 公司市值数据
export interface CompanyMarketCapData {
  rank: number
  code: string
  name: string
  price: number         // 股价(元)
  circulatingShares: string  // 流通A股(股)
  totalShares: string   // 总股数(股)
  circulatingMarketCap: string  // 流通市值(元)
  totalMarketCap: string  // 总市值(元)
}

// 公司主要财务数据
export interface CompanyFinancialData {
  rank: number
  code: string
  name: string
  earningsPerShare: number    // 每股收益(元)
  netAssetsPerShare: number   // 每股净资产(元)
  revenue: string             // 营业收入(元)
  operatingProfit: string     // 营业利润(元)
  netProfit: string           // 净利润(元)
}

// 公司成长能力
export interface CompanyGrowthData {
  code: string
  name: string
  totalShares: string         // 总股本(股)
  circulatingShares: string   // 实际流通A股
  totalAssets: string         // 总资产(元)
  totalAssetsRank: number     // 总资产排名
  revenue: string             // 营业收入(元)
  revenueRank: number         // 营业收入排名
  profitGrowthRate: number    // 净利润增长率
  profitGrowthRank: number    // 净利润增长率排名
}

// 公司收益能力
export interface CompanyProfitabilityData {
  code: string
  name: string
  grossMargin: number         // 销售毛利率(%)
  grossMarginRank: number     // 销售毛利率排名
  netMargin: number           // 销售净利率(%)
  netMarginRank: number       // 销售净利率排名
  roe: number                 // 净资产收益率(%)
  roeRank: number             // 净资产收益率排名
  earningsPerShare: number    // 每股收益(元)
  earningsPerShareRank: number // 每股收益排名
}

// 行业对比数据
export interface IndustryComparison {
  companyName: string
  totalShares: string
  circulatingShares: string
  totalAssets: string
  totalAssetsRank: number
  revenue: string
  revenueRank: number
  profitGrowthRate: number
  profitGrowthRank: number
}

// 行业平均指标
export interface IndustryAverage {
  totalShares: string
  circulatingShares: string
  totalAssets: string
  revenue: string
  profitGrowthRate: number
}

// 相对行业指标对比
export interface RelativeIndustryComparison {
  companyName: string
  totalShares: string
  circulatingShares: string
  totalAssets: string
  revenue: string
  profitGrowthRate: number
  industryAverage: IndustryAverage
  relativeToAverage: {
    totalSharesPercent: number
    circulatingSharesPercent: number
    totalAssetsPercent: number
    revenuePercent: number
    profitGrowthRatePercent: number
  }
}

// 行业地位数据
export interface IndustryPositionData {
  industryInfo: {
    industry: string          // 所属行业
    totalCompanies: number    // 总公司数
  }
  marketData: {
    date: string              // 截止日期
    companies: readonly CompanyMarketData[]
  }
  marketCapData: {
    date: string              // 截止日期
    companies: readonly CompanyMarketCapData[]
  }
  financialData: {
    date: string              // 截止日期
    companies: readonly CompanyFinancialData[]
  }
  growthData: {
    date: string              // 截止日期
    companies: readonly CompanyGrowthData[]
    industryComparison: IndustryComparison
    industryAverage: IndustryAverage
    relativeComparison: RelativeIndustryComparison
  }
  profitabilityData: {
    date: string              // 截止日期
    companies: readonly CompanyProfitabilityData[]
    industryComparison: IndustryComparison
    industryAverage: IndustryAverage
    relativeComparison: RelativeIndustryComparison
  }
}

// 行业地位组件Props
export interface IndustryPositionProps {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}
