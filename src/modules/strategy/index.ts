// 策略模块入口文件
// 解决strategyApi命名冲突问题

// 明确导入并重命名以避免冲突
import { strategyApi as strategyModuleApi } from './strategy'
import { strategyApi as strategyApiModule } from './strategyApi'
import type { StrategyApi } from './strategyApi'

// 明确导出以解决命名冲突
export { strategyModuleApi, strategyApiModule }
export type { StrategyApi }

// 导出backtest模块的其他内容
export * from './backtest'

// Composables
export * from './composables/strategyListComposable'