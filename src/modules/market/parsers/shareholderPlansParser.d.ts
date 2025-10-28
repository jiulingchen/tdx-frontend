/**
 * 股东增减持计划数据解析器
 */
import type { ShareholderPlansData } from '../types/shareholderPlansTypes';
/**
 * 解析股东增减持计划数据
 * @param content 原始内容
 * @returns 解析后的增减持计划数据
 */
export declare function parseShareholderPlansData(content: string): ShareholderPlansData | null;
