import type { Schemas } from '@/types/generated/api-types';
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
export interface RealtimeBarsWsCallbacks {
    onBarsUpdate?: (bars: Bar[], name?: string) => void;
    onError?: (error: Error) => void;
    onOpen?: () => void;
    onClose?: () => void;
}
export declare class RealtimeBarsWsService {
    private eventSource;
    private url;
    private status;
    private symbol;
    private market;
    private period;
    private limit;
    private fallbackToHttp;
    private callbacks;
    constructor(baseUrl?: string);
    setCallbacks(callbacks: RealtimeBarsWsCallbacks): void;
    connect(symbol: string, market: string, period?: string, limit?: number): void;
    disconnect(clearSymbol?: boolean): void;
    getStatus(): WebSocketStatus;
    isFallbackToHttp(): boolean;
}
export declare const realtimeBarsWsService: RealtimeBarsWsService;
export {};
