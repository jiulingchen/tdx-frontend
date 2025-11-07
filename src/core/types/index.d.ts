/**
 * 共享类型定义统一导出入口
 * 避免模块间直接导入类型，实现解耦
 */
export type { Schemas } from '@/types/generated/api-types';
export * from './shared';
export type * from '@/modules/market/types';
export type * from '@/modules/cb/types';
export type * from '@/modules/etf/types';
