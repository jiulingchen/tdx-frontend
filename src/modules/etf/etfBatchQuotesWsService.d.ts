import { WebSocketStatus, type BatchQuotesCallbacks } from '@/core/types/shared';
import type { Schemas } from '@/types/generated/api-types';
type Quote = Schemas.Quote;
export interface EtfBatchQuotesWsCallbacks extends BatchQuotesCallbacks<Quote> {
}
export declare class EtfBatchQuotesWsService {
    private eventSource;
    private url;
    private status;
    private callbacks;
    private symbols;
    private fallbackToHttp;
    constructor(url: string);
    setCallbacks(callbacks: EtfBatchQuotesWsCallbacks): void;
    connect(symbols: string[]): void;
    disconnect(): void;
    getStatus(): WebSocketStatus;
    isFallbackToHttp(): boolean;
}
export declare const etfBatchQuotesWsService: EtfBatchQuotesWsService;
export {};
