import type { ConvertibleBondQuote } from '../types/cbTypes';
/**
 * 适配 WebSocket 返回的可转债行情数据到 ConvertibleBondQuote 接口
 * @param rawData WebSocket 返回的原始数据
 * @returns 适配后的 ConvertibleBondQuote 对象
 */
export declare function adaptCbQuote(rawData: any): ConvertibleBondQuote;
