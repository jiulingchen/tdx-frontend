import type { Schemas } from '@/types/generated/api-types';
export type EtfQuote = Schemas.Quote;
export interface EtfQuoteState {
    quotes: Record<string, EtfQuote>;
    loading: Record<string, boolean>;
    errors: Record<string, string | null>;
    wsConnected: boolean;
}
export declare const useEtfQuoteStore: import("pinia").StoreDefinition<"etfQuote", EtfQuoteState, {}, {
    fetchQuote(symbol: string, market: "SH" | "SZ"): Promise<Schemas.Quote | undefined>;
    subscribeQuotes(symbols: string[], cb: (data: Record<string, EtfQuote>) => void): void;
    unsubscribeQuotes(): void;
    clearAll(): void;
}>;
