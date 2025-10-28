import type { Schemas } from '../../types/generated/api-types';
type Quote = Schemas.Quote;
/**
 * 市场WebSocket服务
 * 提供与marketService.ts相同接口，但使用WebSocket进行实时数据传输
 */
export declare const marketServiceWs: {
    /**
     * 获取股票报价数据（WebSocket方式）
     * WebSocket: /api/market/ws/quote
     * 功能: 实时获取单只股票的报价数据
     * 参数: symbol, market
     * 返回: 股票报价数据
     */
    getQuote(symbol: string, market: "SH" | "SZ"): Promise<{
        data: Quote;
    }>;
    /**
     * 订阅股票报价数据（WebSocket方式）
     * WebSocket: /api/market/ws/quote
     * 功能: 实时订阅单只股票的报价数据
     * 参数: symbol, market, callbacks
     * 返回: WebSocket服务实例
     */
    subscribeQuote(symbol: string, market: "SH" | "SZ", callbacks: any): import("./websocketService").MarketWebSocketService;
    /**
     * 取消订阅股票报价数据
     */
    unsubscribeQuote(): void;
};
export {};
