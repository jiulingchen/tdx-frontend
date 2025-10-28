/**
 * 高层治理数据解析器
 * 解析API返回的content数据，提取高层治理相关信息
 */
import type { ExecutiveGovernanceData } from '../types/executiveGovernanceTypes';
/**
 * 解析高层治理数据
 * @param content - API返回的原始content数据
 * @returns 解析后的结构化数据
 */
export declare function parseExecutiveGovernance(content: string): ExecutiveGovernanceData;
/**
 * 格式化日期显示
 */
export declare function formatDate(dateStr: string): string;
/**
 * 格式化金额显示
 */
export declare function formatAmount(amount: string): string;
