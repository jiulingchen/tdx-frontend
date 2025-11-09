/**
 * Toolbox 模块统一导出
 * 提供统一的接口，避免直接依赖内部实现
 */

// 导出类型定义（公共接口）
export type {
  IntegrityMetric,
  LogItem,
  DataQuality,
  ErrorTrendItem,
  SystemMetric,
  SystemMetricsDetail,
  TradingDay,
  TradingCalendarMonth,
  TradingCalendarData,
  MarketStatus,
  DataStatistic,
  DataStatisticsDetail,
  DataQualityDetail,
  IToolboxApi,
  IChartInstance,
  IChartRenderer,
  ICalculators
} from './types'

// 导出 Composable 接口（不导出实现细节）
export type {
  UseToolboxOptions,
  UseToolboxReturn
} from './composables/toolboxComposable'

export type {
  UseToolServiceOptions,
  UseToolServiceReturn
} from './composables/toolServiceComposable'

// 导出服务工厂函数（用于依赖注入）
export { createToolboxApiAdapter } from './services/toolboxApiAdapter'
export { createCalculatorsAdapter } from './services/calculatorsAdapter'
export { createChartRenderer, ChartOptionGenerator } from './services/chartRendererService'
export { RequestControllerService } from './services/requestControllerService'

// 导出 Composable 函数（用于在组件中使用）
export { useToolbox } from './composables/toolboxComposable'
export { useToolService } from './composables/toolServiceComposable'
