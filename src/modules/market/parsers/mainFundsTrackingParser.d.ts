/**
 * 主力追踪数据解析器
 */
import type { MainFundsTrackingData } from '../types/mainFundsTrackingTypes';
/**
 * 解析股东户数变化数据
 */
export declare function parseShareholderChanges(content: string): any | null;
/**
 * 解析主力追踪数据（带缓存优化）
 * @param content 原始内容
 * @returns 解析后的主力追踪数据
 */
export declare function parseMainFundsTracking(content: string): MainFundsTrackingData;
/**
 * 异步解析主力追踪数据
 * @param content 原始内容
 * @returns Promise<解析后的主力追踪数据>
 */
export declare function parseMainFundsTrackingAsync(content: string): Promise<MainFundsTrackingData>;
