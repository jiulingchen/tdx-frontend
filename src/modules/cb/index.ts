// 可转债模块入口文件

// 导入并导出组合式函数
export { useConvertibleBond } from './useConvertibleBond'

// 导出API服务
export { CbApiService } from './cbApiService'

// 导出类型定义
export type { 
  CbQueryParams,
  ConvertibleBondBasicInfo,
  ConvertibleBondQuote,
  ConversionTerms,
  CallTerms,
  PutTerms,
  ConvertibleBondData,
  ConvertibleBondListItem,
  CbFilterConditions,
  CbSortOptions,
  CbPaginationParams,
  CbPaginationResponse,
  CbHistoricalData,
  CbComponentProps,
  CbApiResponse,
  CbError,
  CbPerformanceMetrics
} from './types/cbTypes'

// 导出数据解析器
export { 
  parseCbBasicInfo,
  parseCbQuote,
  parseConversionTerms,
  parseCallTerms,
  parsePutTerms,
  parseCbData,
  parseCbHistoricalData,
  parseCbListData,
  parseMarketOverview,
  validateAndCleanCbData,
  formatCbNumber,
  calculateConversionPremium,
  calculateBondYield
} from './parsers/cbDataParser'

// 导出composables
export * from './composables/useCbData'

// 导出可转债选择相关
export { useCbSelect } from './CbSelect'
export type { Props as CbSelectProps, Emits as CbSelectEmits } from './CbSelect'

// 导出快速查询相关
export { useQuickQuerySection } from './CbQuickQuerySection'
export type { Props as QuickQueryProps, Emits as QuickQueryEmits } from './CbQuickQuerySection'

// 导出搜索输入相关
export { useCbSearchInput } from './CbSearchInput'
export type { CbSearchInputProps } from './CbSearchInput'

// 导出查询按钮相关
export { useQueryButton } from './CbQueryButton'
export type { Props as QueryButtonProps, Emits as QueryButtonEmits } from './CbQueryButton'