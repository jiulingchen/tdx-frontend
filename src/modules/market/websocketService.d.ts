import type { Schemas } from '@/types/generated/api-types';
import { WebSocketStatus, type WebSocketMessage, type WebSocketCallbacks as BaseWebSocketCallbacks } from '@/core/types/shared';
type Quote = Schemas.Quote;
export { WebSocketStatus, type WebSocketMessage };
export interface WebSocketCallbacks extends BaseWebSocketCallbacks<Quote> {
    onQuoteUpdate?: (quote: Quote) => void;
}
export declare class MarketWebSocketService {
    private eventSource;
    private url;
    private status;
    private callbacks;
    private symbol;
    private market;
    private fallbackToHttp;
    constructor(url: string);
    setCallbacks(callbacks: WebSocketCallbacks): void;
    connect(symbol: string, market: string): void;
    disconnect(): void;
    getStatus(): WebSocketStatus;
    sendMessage(message: WebSocketMessage): void;
    isFallbackToHttp(): boolean;
}
export declare const marketWebSocketService: MarketWebSocketService;
