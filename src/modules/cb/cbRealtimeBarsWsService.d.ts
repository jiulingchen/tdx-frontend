import type { Schemas } from '../../types/generated/api-types';
type Bar = Schemas.Bar;
export declare enum WebSocketStatus {
    DISCONNECTED = "DISCONNECTED",
    CONNECTING = "CONNECTING",
    CONNECTED = "CONNECTED",
    ERROR = "ERROR",
    RECONNECTING = "RECONNECTING"
}
export interface WebSocketMessage {
    type: 'bars' | 'error' | 'ping' | 'pong';
    data?: any;
}
export interface CbRealtimeBarsWsCallbacks {
    onBarsUpdate?: (bars: Bar[]) => void;
    onError?: (error: Error) => void;
    onOpen?: () => void;
    onClose?: () => void;
}
export declare class CbRealtimeBarsWsService {
    private ws;
    private url;
    private status;
    private symbol;
    private market;
    private period;
    private limit;
    private reconnectAttempts;
    private maxReconnectAttempts;
    private reconnectInterval;
    private reconnectTimer;
    private connectionTimeout;
    private fallbackToHttp;
    private callbacks;
    constructor(baseUrl?: string);
    setCallbacks(callbacks: CbRealtimeBarsWsCallbacks): void;
    connect(symbol: string, market: string, period?: string, limit?: number): void;
    private reconnect;
    disconnect(clearSymbol?: boolean): void;
    getStatus(): WebSocketStatus;
    isFallbackToHttp(): boolean;
}
export declare const cbRealtimeBarsWsService: CbRealtimeBarsWsService;
export {};
