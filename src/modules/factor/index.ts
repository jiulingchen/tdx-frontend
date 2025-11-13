/**
 * 因子模块统一导出入口
 * 解决命名冲突，实现解耦
 */

// 因子服务API（从factor.ts导入）
import { factorApi as factorServiceApi } from './factor'
export { factorServiceApi }

// 因子数据API（从factorApi.ts导入）
import { factorApi as factorDataApi } from './factorApi'
import type { FactorApi } from './factorApi'
export { factorDataApi }
export type { FactorApi }

// 因子模型API服务
export { FactorModelApiService } from './factorModelApiService'
export type {
  Factor,
  FactorParameter,
  FactorClassification,
  FactorConstructionConfig,
  FactorStandardizationConfig,
  ModelTrainingConfig,
  ModelEvaluationResult,
  FactorBacktestResult,
  FactorPerformanceAnalysis
} from './types/factorModelTypes'

// Store
export { useFactorModelStore } from './factorModelStore'

// 统一导出，使用更明确的命名
export const factorApi = {
  // 因子服务相关（原factor.ts）
  service: factorServiceApi,
  // 因子数据相关（原factorApi.ts）
  data: factorDataApi
}

// Composables
export * from './composables/factorsComposable'
export * from './composables/useFactorModel'
