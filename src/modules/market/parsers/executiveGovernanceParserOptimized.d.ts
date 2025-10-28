/**
 * 优化的高层治理数据解析器
 * 提供高性能的数据解析和缓存机制
 */
import type { ExecutiveGovernanceData } from '../types/executiveGovernanceTypes';
/**
 * 优化的高层治理数据解析函数
 * @param content - API返回的原始content数据
 * @returns 解析后的结构化数据
 */
export declare function parseExecutiveGovernanceOptimized(content: string): ExecutiveGovernanceData;
/**
 * 格式化日期显示
 */
export declare function formatDate(dateStr: string): string;
/**
 * 格式化金额显示
 */
export declare function formatAmount(amount: string): string;
export declare const executiveGovernanceParseUtils: {
    clearCache: () => void;
    parseOptimized: typeof parseExecutiveGovernanceOptimized;
};
