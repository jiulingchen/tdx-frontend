import type { IndustryPositionData } from '../types/industryPositionTypes';
/**
 * 异步解析行业地位内容
 * @param content 原始内容字符串
 * @returns Promise<解析后的行业地位数据>
 */
export declare function parseIndustryPositionAsync(content: string): Promise<IndustryPositionData>;
/**
 * 解析行业地位内容
 * @param content 原始内容字符串
 * @returns 解析后的行业地位数据
 */
export declare function parseIndustryPosition(content: string): IndustryPositionData;
