/**
 * 策略模块统一导出入口
 * 解决命名冲突，实现解耦
 */

// 策略服务API（从strategy.ts导入）
import { strategyApi as strategyServiceApi } from './strategy'
export { strategyServiceApi }

// 策略数据API（从strategyApi.ts导入）
import { strategyApi as strategyDataApi } from './strategyApi'
import type { StrategyApi } from './strategyApi'
export { strategyDataApi }
export type { StrategyApi }

// 统一导出，使用更明确的命名
export const strategyApi = {
  // 策略服务相关（原strategy.ts）
  service: strategyServiceApi,
  // 策略数据相关（原strategyApi.ts）
  data: strategyDataApi
}

// 导出backtest模块的其他内容
export * from './backtest'

// Composables
export * from './composables/strategyListComposable'
