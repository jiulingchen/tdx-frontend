// 因子模块入口文件
// 解决factorApi命名冲突问题

// 明确导入并重命名以避免冲突
import {factorApi as factorModuleApi} from './factor'
import type {FactorApi} from './factorApi'
import {factorApi as factorApiModule} from './factorApi'

// 明确导出以解决命名冲突
export { factorModuleApi, factorApiModule }
export type { FactorApi }

// Composables
export * from './composables/factorsComposable'
