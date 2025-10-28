/**
 * 优化的股东研究数据解析器
 * 提供缓存、性能监控和并行处理能力
 */
import type { ShareholdersData, ControllingShareholdersData, ShareholderPlansData, ShareholderChangesData, ShareholderVariationsData } from '../modules/market/types';
/**
 * 优化的股东研究数据解析器
 */
export declare const parseShareholdersDataOptimized: (content: string) => ShareholdersData | null;
/**
 * 优化的控股股东数据解析器
 */
export declare const parseControllingShareholdersOptimized: (content: string) => ControllingShareholdersData | null;
/**
 * 优化的股东增减持计划解析器
 */
export declare const parseShareholderPlansOptimized: (content: string) => ShareholderPlansData | null;
/**
 * 优化的股东持股变动解析器
 */
export declare const parseShareholderChangesOptimized: (content: string) => ShareholderChangesData | null;
/**
 * 优化的股东变化解析器
 */
export declare const parseShareholderVariationsOptimized: (content: string) => ShareholderVariationsData | null;
/**
 * 清理所有缓存
 */
export declare function clearShareholderParseCache(): void;
