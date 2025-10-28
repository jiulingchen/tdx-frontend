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
export interface BatchQuotesWsCallbacks {
    onQuotesUpdate?: (quotes: Record<string, Quote>) => void;
    onOpen?: () => void;
    onClose?: () => void;
    onError?: (error: Error) => void;
}
export declare class BatchQuotesWsService {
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
    setCallbacks(callbacks: BatchQuotesWsCallbacks): void;
    connect(symbols: string[]): void;
    disconnect(): void;
    getStatus(): WebSocketStatus;
    sendMessage(message: WebSocketMessage): void;
    isFallbackToHttp(): boolean;
}
export declare const batchQuotesWsService: BatchQuotesWsService;
export {};
