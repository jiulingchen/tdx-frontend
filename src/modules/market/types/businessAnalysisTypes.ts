/**
 * 经营分析相关类型定义
 */

// 主营业务数据类型
export interface MainBusinessData {
  businessScope: string          // 经营范围
  mainBusiness?: string          // 主营业务
  businessModel?: string         // 经营模式
  marketPosition?: string        // 市场地位
  competitiveAdvantage?: string  // 竞争优势
}

// 主营构成分析数据类型
export interface BusinessCompositionData {
  revenueComposition: Array<{
    business: string    // 业务类型
    revenue: string     // 收入
    ratio: string       // 占比
    growth: string      // 增长率
  }>
  profitComposition: Array<{
    business: string    // 业务类型
    profit: string      // 利润
    ratio: string       // 占比
    margin: string      // 利润率
    cost?: string       // 营业成本
    costRatio?: string  // 成本比例
  }>
  analysis: string      // 构成分析
  // 新增：多时间段和多维度数据
  timePeriods?: Array<{
    date: string        // 截止日期
    dimensions: {
      industry: Array<{
        business: string
        revenue: string
        revenueRatio: string
        cost: string
        costRatio: string
        profit: string
        profitRatio: string
        margin: string
      }>
      product: Array<{
        business: string
        revenue: string
        revenueRatio: string
        cost: string
        costRatio: string
        profit: string
        profitRatio: string
        margin: string
      }>
      region: Array<{
        business: string
        revenue: string
        revenueRatio: string
        cost: string
        costRatio: string
        profit: string
        profitRatio: string
        margin: string
      }>
    }
  }>
}

// 经营投资数据类型
export interface BusinessInvestmentData {
  // 原有字段保持兼容
  investmentProjects: Array<{
    project: string     // 项目名称
    amount: string      // 投资金额
    progress: string    // 投资进度
    return: string      // 预期回报
  }>
  investmentStrategy: string    // 投资策略
  riskAssessment: string       // 风险评估
  futurePlans: string          // 未来规划
  
  // 新增：年报/半年报经营情况评述
  businessReports?: Array<{
    period: string      // 报告期（如：2025年半年报、2024年年报）
    overallSituation: string  // 总体经营情况
    outlook: string     // 未来展望
    keyMetrics?: Array<{
      name: string      // 指标名称
      value: string     // 指标值
      unit?: string     // 单位
      change?: string   // 变化情况
    }>
  }>
}

// 关联企业经营状况数据类型
export interface RelatedCompaniesData {
  companies: Array<{
    name: string        // 关联企业名称
    revenue: string     // 营业收入(元)
    profit: string      // 净利润(元)
    totalAssets: string // 总资产(元)
  }>
  summary: string       // 关联企业总结
}

// 经营分析完整数据类型
export interface BusinessAnalysisData {
  mainBusiness: MainBusinessData | null
  businessComposition: BusinessCompositionData | null
  businessInvestment: BusinessInvestmentData | null
  relatedCompanies: RelatedCompaniesData | null
}

// 经营分析组件Props类型
export interface BusinessAnalysisProps {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}
