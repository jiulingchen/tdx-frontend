import type { RealTimeQuoteData } from '@/core/types/shared';
/**
 * ETF数据适配器
 */
export declare function fetchEtfQuote(symbol: string, market: 'SH' | 'SZ'): Promise<RealTimeQuoteData>;
export declare function adaptEtfQuote(quote: any, name?: string): RealTimeQuoteData;
