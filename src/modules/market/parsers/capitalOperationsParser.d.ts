/**
 * 资本运作数据解析器
 */
import type { CapitalOperationsData } from '../types/capitalOperationsTypes';
/**
 * 解析资本运作内容数据
 * @param content 原始内容
 * @returns 解析后的资本运作数据
 */
export declare function parseCapitalOperationsContent(content: string): CapitalOperationsData | null;
