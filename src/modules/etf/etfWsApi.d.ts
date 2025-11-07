import { type EtfWebSocketCallbacks } from './etfWebsocketService';
import type { RealTimeQuoteData } from '@/core/types/shared';
/**
 * ETF WebSocket API服务
 */
export declare const etfWsApi: {
    /**
     * 订阅ETF报价数据
     * WebSocket: /api/etf/ws/quote
     * 功能: 实时获取单只ETF的报价数据
     * 参数: symbol, market
     * 返回: ETF报价数据
     */
    subscribeQuote(symbol: string, market: "SH" | "SZ", callbacks: EtfWebSocketCallbacks): import("./etfWebsocketService").EtfWebSocketService;
    /**
     * 取消订阅ETF报价数据
     */
    unsubscribeQuote(): void;
    /**
     * 获取ETF报价数据（兼容原有API接口）
     */
    getQuote(symbol: string, market: "SH" | "SZ"): Promise<{
        data: RealTimeQuoteData;
    }>;
};
