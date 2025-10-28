/**
 * 机构持股明细数据解析器
 */
import type { CompleteInstitutionalHoldingsData } from '../types/institutionalHoldingsTypes';
/**
 * 解析机构持股明细数据
 * @param content 原始文本内容
 * @returns 解析后的机构持股明细数据
 */
export declare const parseInstitutionalHoldingsData: (content: string) => CompleteInstitutionalHoldingsData;
/**
 * 格式化持股数量
 * @param shares 持股数量字符串
 * @returns 格式化后的持股数量
 */
export declare const formatShares: (shares: string) => string;
/**
 * 格式化持股比例
 * @param ratio 持股比例字符串
 * @returns 格式化后的持股比例
 */
export declare const formatRatio: (ratio: string) => string;
/**
 * 格式化变动情况
 * @param change 变动情况字符串
 * @returns 格式化后的变动情况
 */
export declare const formatChange: (change: string) => string;
