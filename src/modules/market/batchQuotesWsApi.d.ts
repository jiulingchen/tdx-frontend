import { type BatchQuotesWsCallbacks } from './batchQuotesWsService';
import type { Schemas } from '../../types/generated/api-types';
type Quote = Schemas.Quote;
/**
 * 批量行情WebSocket API服务
 */
export declare const batchQuotesWsApi: {
    /**
     * 订阅多个股票报价数据
     * WebSocket: /api/market/ws/quotes
     * 功能: 实时获取多个股票的报价数据
     * 参数: symbols
     * 返回: 股票报价数据映射
     */
    subscribeQuotes(symbols: string[], callbacks: BatchQuotesWsCallbacks): import("./batchQuotesWsService").BatchQuotesWsService;
    /**
     * 取消订阅股票报价数据
     */
    unsubscribeQuotes(): void;
    /**
     * 获取多个股票报价数据（兼容原有API接口）
     */
    getQuotes(symbols: string[]): Promise<{
        data: Record<string, Quote>;
    }>;
};
export {};
