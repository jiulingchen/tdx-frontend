/**
 * 经营分析数据解析器
 */
import type { BusinessAnalysisData } from '../types/businessAnalysisTypes';
/**
 * 异步解析经营分析数据（带缓存优化）
 * @param content 原始内容
 * @returns Promise<解析后的经营分析数据>
 */
export declare function parseBusinessAnalysisAsync(content: string): Promise<BusinessAnalysisData>;
/**
 * 解析经营分析数据（带缓存优化）
 * @param content 原始内容
 * @returns 解析后的经营分析数据
 */
export declare function parseBusinessAnalysis(content: string): BusinessAnalysisData;
