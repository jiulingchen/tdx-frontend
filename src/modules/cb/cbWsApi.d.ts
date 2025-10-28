import { type CbWebSocketCallbacks } from './cbWebsocketService';
import type { ConvertibleBondQuote } from './types/cbTypes';
/**
 * 可转债WebSocket API服务
 */
export declare const cbWsApi: {
    /**
     * 订阅可转债报价数据
     * WebSocket: /api/cb/ws/quote
     * 功能: 实时获取单只可转债的报价数据
     * 参数: symbol, market
     * 返回: 可转债报价数据
     */
    subscribeQuote(symbol: string, market: "SH" | "SZ", callbacks: CbWebSocketCallbacks): import("./cbWebsocketService").CbWebSocketService;
    /**
     * 取消订阅可转债报价数据
     */
    unsubscribeQuote(): void;
    /**
     * 获取可转债报价数据（兼容原有API接口）
     */
    getQuote(symbol: string, market: "SH" | "SZ"): Promise<{
        data: ConvertibleBondQuote;
    }>;
};
