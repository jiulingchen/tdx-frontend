/**
 * 股东研究数据解析器
 */
import type { ShareholdersData } from '../types/shareholdersTypes';
/**
 * 解析股东研究数据
 * @param content 原始内容
 * @returns 解析后的股东数据
 */
export declare function parseShareholdersData(content: string): ShareholdersData | null;
