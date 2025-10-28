import { type WebSocketCallbacks } from './websocketService';
import type { Schemas } from '../../types/generated/api-types';
type Quote = Schemas.Quote;
/**
 * 市场WebSocket API服务
 */
export declare const marketWsApi: {
    /**
     * 订阅股票报价数据
     * WebSocket: /api/market/ws/quote
     * 功能: 实时获取单只股票的报价数据
     * 参数: symbol, market
     * 返回: 股票报价数据
     */
    subscribeQuote(symbol: string, market: "SH" | "SZ", callbacks: WebSocketCallbacks): import("./websocketService").MarketWebSocketService;
    /**
     * 取消订阅股票报价数据
     */
    unsubscribeQuote(): void;
    /**
     * 获取股票报价数据（兼容原有API接口）
     */
    getQuote(symbol: string, market: "SH" | "SZ"): Promise<{
        data: Quote;
    }>;
};
export {};
