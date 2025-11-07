import { WebSocketStatus } from '@/core/types/shared';
export interface EtfWebSocketCallbacks {
    onBarsUpdate?: (bars: any[], name?: string) => void;
    onError?: (error: Error) => void;
    onConnect?: () => void;
    onDisconnect?: () => void;
}
declare class EtfRealtimeBarsWsService {
    private eventSource;
    private status;
    private callbacks;
    private fallbackToHttp;
    private symbol;
    private market;
    private category;
    private limit;
    connect(symbol: string, market: 'SH' | 'SZ', category?: string, limit?: number, callbacks?: EtfWebSocketCallbacks): Promise<void>;
    disconnect(): void;
    subscribe(symbol: string, market: 'SH' | 'SZ', category?: string, limit?: number, callbacks?: EtfWebSocketCallbacks): Promise<void>;
    unsubscribe(): void;
    getStatus(): WebSocketStatus;
    isConnected(): boolean;
    shouldFallbackToHttp(): boolean;
}
export declare const etfRealtimeBarsWsService: EtfRealtimeBarsWsService;
export {};
