import type { Schemas } from '@/types/generated/api-types';
import type { RealTimeQuoteData } from '../types';
type Quote = Schemas.Quote;
/**
 * 股票市场数据适配器
 * 将Quote接口转换为RealTimeQuoteData接口
 */
export declare function adaptMarketQuote(quote: Quote, name?: string): RealTimeQuoteData;
export {};
