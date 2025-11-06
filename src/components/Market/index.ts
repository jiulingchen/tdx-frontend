/**
 * Market组件统一导出入口
 * 避免直接导入子组件，实现解耦
 */

// 使用动态导入，避免循环依赖和强耦合
export const MarketComponents = {
  // 行业分析组件
  IndustryAnalysisComponents: () => import('./IndustryAnalysis/IndustryAnalysisComponents.vue'),
  
  // 公司相关组件
  CompanyProfileSection: () => import('./CompanyProfileSection.vue'),
  LatestReminder: () => import('./LatestReminder/LatestReminder.vue'),
  
  // 机构持仓组件
  InstitutionalHoldings: () => import('./InstitutionalHoldings/InstitutionalHoldings.vue'),
  
  // 概念板块组件
  ConceptSectors: () => import('./ConceptSectors/ConceptSectors.vue'),
  
  // 风险警告组件
  RiskWarning: () => import('./RiskWarning/RiskWarning.vue'),
  
  // 财务分析组件
  FinancialIndicators: () => import('./FinancialAnalysis/FinancialIndicators.vue'),
  ReportSummary: () => import('./FinancialAnalysis/ReportSummary.vue'),
  SubjectChanges: () => import('./FinancialAnalysis/SubjectChanges.vue'),
  RingAnalysis: () => import('./FinancialAnalysis/RingAnalysis.vue'),
  
  // 资本结构组件
  CapitalStructure: () => import('./CapitalStructure/index.vue'),
  ShareholdersSection: () => import('./ShareholdersSection/index.vue'),
  CapitalOperations: () => import('./CapitalOperations/index.vue'),
  
  // 行业评论组件
  IndustryComments: () => import('./IndustryComments/index.vue'),
  
  // 公司事件组件
  CompanyEventsSection: () => import('./CompanyEvents/index.vue'),
  
  // 研究报告组件
  ResearchReportsSection: () => import('./ResearchReports/index.vue'),
  
  // 经营分析组件
  BusinessAnalysis: () => import('./BusinessAnalysis/index.vue'),
  
  // 主力资金跟踪组件
  MainFundsTracking: () => import('./MainFundsTracking/index.vue'),
  
  // 分红拆股组件
  DividendsSplits: () => import('./DividendsSplits/index.vue'),
  
  // 高层治理组件
  ExecutiveGovernance: () => import('./ExecutiveGovernance/index.vue'),
  
  // 龙虎榜单组件
  DragonTigerList: () => import('./DragonTigerList/index.vue'),
  
  // 相关股票组件
  RelatedStocks: () => import('./RelatedStocks/index.vue'),
}

/**
 * 获取组件（兼容Vue的defineAsyncComponent）
 */
export function getMarketComponent(componentName: keyof typeof MarketComponents) {
  return MarketComponents[componentName]
}

// 导出子组件目录的导出入口
export * from './CompanyProfileSection'

