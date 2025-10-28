/**
 * 可转债数据解析器
 * 解析从API获取的原始数据，转换为前端可用的格式
 */
import type { ConvertibleBondData, ConvertibleBondBasicInfo, ConvertibleBondQuote, ConversionTerms, CallTerms, PutTerms, CbHistoricalData } from '../types/cbTypes';
/**
 * 解析可转债基础信息
 */
export declare function parseCbBasicInfo(rawData: any): ConvertibleBondBasicInfo;
/**
 * 解析可转债行情数据
 */
export declare function parseCbQuote(rawData: any): ConvertibleBondQuote;
/**
 * 解析转股条款
 */
export declare function parseConversionTerms(rawData: any): ConversionTerms;
/**
 * 解析赎回条款
 */
export declare function parseCallTerms(rawData: any): CallTerms;
/**
 * 解析回售条款
 */
export declare function parsePutTerms(rawData: any): PutTerms;
/**
 * 解析可转债完整数据
 */
export declare function parseCbData(rawData: any): ConvertibleBondData;
/**
 * 解析可转债历史数据
 */
export declare function parseCbHistoricalData(rawData: any[]): CbHistoricalData[];
/**
 * 解析可转债列表数据
 */
export declare function parseCbListData(rawData: any[]): any[];
/**
 * 解析市场概览数据
 */
export declare function parseMarketOverview(rawData: any): any;
/**
 * 数据验证和清理
 */
export declare function validateAndCleanCbData(data: any): any;
/**
 * 格式化数值显示
 */
export declare function formatCbNumber(value: number, type?: 'price' | 'percent' | 'volume' | 'amount'): string;
/**
 * 计算转股溢价率
 */
export declare function calculateConversionPremium(cbPrice: number, underlyingPrice: number, conversionPrice: number): number;
/**
 * 计算债券收益率
 */
export declare function calculateBondYield(cbPrice: number, faceValue: number, couponRate: number, yearsToMaturity: number): number;
