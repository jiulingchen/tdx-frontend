import { type CbBatchQuotesWsCallbacks } from './cbBatchQuotesWsService';
import type { ConvertibleBondQuote } from './types/cbTypes';
/**
 * 可转债批量行情WebSocket API服务
 */
export declare const cbBatchQuotesWsApi: {
    /**
     * 订阅多个可转债报价数据
     * WebSocket: /api/cb/ws/quotes
     * 功能: 实时获取多个可转债的报价数据
     * 参数: symbols
     * 返回: 可转债报价数据映射
     */
    subscribeQuotes(symbols: string[], callbacks: CbBatchQuotesWsCallbacks): import("./cbBatchQuotesWsService").CbBatchQuotesWsService;
    /**
     * 取消订阅可转债报价数据
     */
    unsubscribeQuotes(): void;
    /**
     * 获取多个可转债报价数据（兼容原有API接口）
     */
    getQuotes(symbols: string[]): Promise<{
        data: Record<string, ConvertibleBondQuote>;
    }>;
};
