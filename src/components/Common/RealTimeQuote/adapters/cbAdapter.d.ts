import type { RealTimeQuoteData } from '../types';
/**
 * 可转债数据适配器
 */
export declare function fetchCbQuote(symbol: string): Promise<RealTimeQuoteData>;
