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
export interface CbBatchQuotesWsCallbacks {
    onQuotesUpdate?: (quotes: Record<string, ConvertibleBondQuote>) => void;
    onOpen?: () => void;
    onClose?: () => void;
    onError?: (error: Error) => void;
}
export declare class CbBatchQuotesWsService {
    private ws;
    private url;
    private status;
    private reconnectAttempts;
    private maxReconnectAttempts;
    private reconnectInterval;
    private callbacks;
    private symbols;
    private fallbackToHttp;
    constructor(url: string);
    setCallbacks(callbacks: CbBatchQuotesWsCallbacks): void;
    connect(symbols: string[]): void;
    disconnect(): void;
    getStatus(): WebSocketStatus;
    sendMessage(message: WebSocketMessage): void;
    isFallbackToHttp(): boolean;
}
export declare const cbBatchQuotesWsService: CbBatchQuotesWsService;
