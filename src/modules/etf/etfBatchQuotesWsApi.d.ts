import type { Schemas } from '@/types/generated/api-types';
import { type EtfBatchQuotesWsCallbacks } from './etfBatchQuotesWsService';
type Quote = Schemas.Quote;
export declare const etfBatchQuotesWsApi: {
    subscribeQuotes(symbols: string[], callbacks: EtfBatchQuotesWsCallbacks): import("./etfBatchQuotesWsService").EtfBatchQuotesWsService;
    unsubscribeQuotes(): void;
    getQuotes(symbols: string[]): Promise<{
        data: Record<string, Quote>;
    }>;
};
export {};
