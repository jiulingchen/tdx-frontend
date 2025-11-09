/**
 * Toolbox组件统一导出入口
 * 避免直接导入子组件，实现解耦
 */

// 使用动态导入，避免循环依赖和强耦合
export const ToolboxComponents = {
  // Dashboard组件
  DashboardTab: () => import('./Dashboard/DashboardTab.vue'),
  DataIntegrityOverview: () => import('./Dashboard/DataIntegrityOverview.vue'),
  LogStatsCard: () => import('./Dashboard/LogStatsCard.vue'),
  DataQualityTrendChart: () => import('./Dashboard/DataQualityTrendChart.vue'),
  ErrorTrendChart: () => import('./Dashboard/ErrorTrendChart.vue'),
  ErrorSourceChart: () => import('./Dashboard/ErrorSourceChart.vue'),
  SystemMetricsChart: () => import('./Dashboard/SystemMetricsChart.vue'),
  SystemMetricsDetailCard: () => import('./Dashboard/SystemMetricsDetailCard.vue'),
  MarketStatusCard: () => import('./Dashboard/MarketStatusCard.vue'),
  DataQualityDetailCard: () => import('./Dashboard/DataQualityDetailCard.vue'),
  DataStatisticsDetailCard: () => import('./Dashboard/DataStatisticsDetailCard.vue'),
  RecentLogsTable: () => import('./Dashboard/RecentLogsTable.vue'),
  SystemMetricsTable: () => import('./Dashboard/SystemMetricsTable.vue'),
  DataQualityTable: () => import('./Dashboard/DataQualityTable.vue'),
  TradingCalendarCard: () => import('./Dashboard/TradingCalendarCard.vue'),
  
  // Tools组件
  ToolsTab: () => import('./Tools/ToolsTab.vue'),
  CompoundInterestCalculator: () => import('./Tools/CompoundInterestCalculator.vue'),
  RoiCalculator: () => import('./Tools/RoiCalculator.vue'),
  AnnualizedReturnCalculator: () => import('./Tools/AnnualizedReturnCalculator.vue'),
  ValueAtRiskCalculator: () => import('./Tools/ValueAtRiskCalculator.vue'),
  SharpeRatioCalculator: () => import('./Tools/SharpeRatioCalculator.vue'),
  MaxDrawdownCalculator: () => import('./Tools/MaxDrawdownCalculator.vue')
}

/**
 * 获取Toolbox组件（兼容Vue的defineAsyncComponent）
 */
export function getToolboxComponent(componentName: keyof typeof ToolboxComponents) {
  return ToolboxComponents[componentName]
}

