/**
 * 共享类型定义统一导出入口
 * 避免模块间直接导入类型，实现解耦
 */

// 从生成的API类型导出
export type { Schemas } from '../../types/generated/api-types'

// 共享类型定义
export * from './shared'

// 市场相关类型
// export type * from '@/modules/market/types'  // Temporarily disabled due to missing type declarations

// 可转债相关类型
// export type * from '@/modules/cb/types'  // Temporarily disabled due to missing type declarations

// ETF相关类型
// export type * from '@/modules/etf/types'  // Temporarily disabled due to missing type declarations