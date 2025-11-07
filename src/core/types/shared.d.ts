/**
 * 共享类型定义
 * 避免模块间直接导入类型，实现解耦
 */
export declare enum WebSocketStatus {
    CONNECTING = "CONNECTING",
    CONNECTED = "CONNECTED",
    DISCONNECTED = "DISCONNECTED",
    ERROR = "ERROR",
    RECONNECTING = "RECONNECTING"
}
export interface WebSocketMessage<T = any> {
    type: string;
    data: T;
    timestamp?: number;
}
export interface RealTimeQuoteData {
    symbol: string;
    name?: string;
    lastPrice: number;
    openPrice?: number;
    open?: number;
    highPrice?: number;
    high?: number;
    lowPrice?: number;
    low?: number;
    preClosePrice?: number;
    prevClose?: number;
    volume: number;
    amount?: number;
    turnover?: number;
    change: number;
    changePercent: number;
    market: 'SH' | 'SZ';
    updateTime?: string;
}
export interface WebSocketCallbacks<T = any> {
    onUpdate?: (data: T) => void;
    onOpen?: () => void;
    onClose?: () => void;
    onError?: (error: Error) => void;
}
export interface BatchQuotesCallbacks<T = any> {
    onQuotesUpdate?: (quotes: Record<string, T>) => void;
    onOpen?: () => void;
    onClose?: () => void;
    onError?: (error: Error) => void;
}
