import type { ConvertibleBondQuote } from '@/modules/cb/types/cbTypes';
export interface CbQuoteOptions {
    autoRefreshInterval?: number;
    maxRetries?: number;
}
export declare function useCbQuote(symbol: string, market: 'SH' | 'SZ', options?: CbQuoteOptions): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    quote: import("vue").Ref<{
        symbol: string;
        name: string;
        market: "SH" | "SZ";
        lastPrice: number;
        change: number;
        changePercent: number;
        volume: number;
        turnover: number;
        open: number;
        high: number;
        low: number;
        prevClose: number;
        conversionPremium: number;
        bondYield: number;
        impliedVolatility: number;
        underlyingPrice: number;
        underlyingChange: number;
        underlyingChangePercent: number;
        updateTime: string;
    } | null, ConvertibleBondQuote | {
        symbol: string;
        name: string;
        market: "SH" | "SZ";
        lastPrice: number;
        change: number;
        changePercent: number;
        volume: number;
        turnover: number;
        open: number;
        high: number;
        low: number;
        prevClose: number;
        conversionPremium: number;
        bondYield: number;
        impliedVolatility: number;
        underlyingPrice: number;
        underlyingChange: number;
        underlyingChangePercent: number;
        updateTime: string;
    } | null>;
    fetchQuote: (retryCount?: number) => Promise<void>;
    startAutoRefresh: () => void;
    stopAutoRefresh: () => void;
};
