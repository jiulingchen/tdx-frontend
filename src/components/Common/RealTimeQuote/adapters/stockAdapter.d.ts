import type { RealTimeQuoteData } from '../types';
/**
 * 股票数据适配器
 */
export declare function fetchStockQuote(symbol: string, market: string): Promise<RealTimeQuoteData>;
