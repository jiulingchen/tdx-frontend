import type { RealTimeQuoteData } from '@/core/types/shared';
export declare enum EtfWebSocketStatus {
    CONNECTING = "CONNECTING",
    CONNECTED = "CONNECTED",
    DISCONNECTED = "DISCONNECTED",
    ERROR = "ERROR"
}
export interface EtfWebSocketMessage {
    type: string;
    data: any;
}
export interface EtfWebSocketCallbacks {
    onQuoteUpdate?: (quote: RealTimeQuoteData) => void;
    onOpen?: () => void;
    onClose?: () => void;
    onError?: (error: Error) => void;
}
export declare class EtfWebSocketService {
    private eventSource;
    private url;
    private status;
    private callbacks;
    private symbol;
    private market;
    private fallbackToHttp;
    constructor(url: string);
    setCallbacks(callbacks: EtfWebSocketCallbacks): void;
    connect(symbol: string, market: string): void;
    disconnect(): void;
    getStatus(): EtfWebSocketStatus;
    sendMessage(message: EtfWebSocketMessage): void;
    isFallbackToHttp(): boolean;
}
export declare const etfWebSocketService: EtfWebSocketService;
