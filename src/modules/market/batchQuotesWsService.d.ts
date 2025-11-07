import type { Schemas } from '@/types/generated/api-types';
import { WebSocketStatus, type WebSocketMessage, type BatchQuotesCallbacks } from '@/core/types/shared';
type Quote = Schemas.Quote;
export { WebSocketStatus, type WebSocketMessage };
export interface BatchQuotesWsCallbacks extends BatchQuotesCallbacks<Quote> {
}
export declare class BatchQuotesWsService {
    private eventSource;
    private url;
    private status;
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
