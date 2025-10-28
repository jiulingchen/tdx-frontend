import type { Schemas } from '../../types/generated/api-types';
type Quote = Schemas.Quote;
export declare enum WebSocketStatus {
    CONNECTING = "CONNECTING",
    CONNECTED = "CONNECTED",
    DISCONNECTED = "DISCONNECTED",
    ERROR = "ERROR"
}
export interface WebSocketMessage {
    type: string;
    data: any;
}
export interface WebSocketCallbacks {
    onQuoteUpdate?: (quote: Quote) => void;
    onOpen?: () => void;
    onClose?: () => void;
    onError?: (error: Error) => void;
}
export declare class MarketWebSocketService {
    private ws;
    private url;
    private status;
    private reconnectAttempts;
    private maxReconnectAttempts;
    private reconnectInterval;
    private callbacks;
    private symbol;
    private market;
    private fallbackToHttp;
    private heartbeatInterval;
    private heartbeatTimeout;
    constructor(url: string);
    setCallbacks(callbacks: WebSocketCallbacks): void;
    connect(symbol: string, market: string): void;
    private startHeartbeat;
    private stopHeartbeat;
    private reconnect;
    disconnect(clearSymbol?: boolean): void;
    getStatus(): WebSocketStatus;
    sendMessage(message: WebSocketMessage): void;
    isFallbackToHttp(): boolean;
}
export declare const marketWebSocketService: MarketWebSocketService;
export {};
