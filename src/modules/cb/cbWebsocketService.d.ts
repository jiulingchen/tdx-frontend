import type { ConvertibleBondQuote } from './types/cbTypes';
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
export interface CbWebSocketCallbacks {
    onQuoteUpdate?: (quote: ConvertibleBondQuote) => void;
    onOpen?: () => void;
    onClose?: () => void;
    onError?: (error: Error) => void;
}
export declare class CbWebSocketService {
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
    constructor(url: string);
    setCallbacks(callbacks: CbWebSocketCallbacks): void;
    connect(symbol: string, market: string): void;
    disconnect(): void;
    getStatus(): WebSocketStatus;
    sendMessage(message: WebSocketMessage): void;
    isFallbackToHttp(): boolean;
}
export declare const cbWebSocketService: CbWebSocketService;
