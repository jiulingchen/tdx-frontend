/**
 * 控股股东与实际控制人数据解析器
 */
import type { ControllingShareholdersData } from '../types/controllingShareholdersTypes';
/**
 * 解析控股股东与实际控制人数据
 * @param content 原始内容
 * @returns 解析后的控股股东数据
 */
export declare function parseControllingShareholdersData(content: string): ControllingShareholdersData | null;
