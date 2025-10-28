import type { RealTimeQuoteProps, RealTimeQuoteData } from './types.ts';
/**
 * WebSocket实时报价组合式函数
 */
export declare function useRealTimeQuoteWs(props: RealTimeQuoteProps): {
    quoteData: import("vue").Ref<{
        symbol: string;
        name: string;
        market: string;
        lastPrice: number;
        change: number;
        changePercent: number;
        volume: number;
        turnover: number;
        open: number;
        high: number;
        low: number;
        prevClose: number;
        updateTime: string;
    } | null, RealTimeQuoteData | {
        symbol: string;
        name: string;
        market: string;
        lastPrice: number;
        change: number;
        changePercent: number;
        volume: number;
        turnover: number;
        open: number;
        high: number;
        low: number;
        prevClose: number;
        updateTime: string;
    } | null>;
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    autoRefresh: import("vue").Ref<boolean, boolean>;
    priceChangeClass: import("vue").ComputedRef<"neutral" | "positive" | "negative">;
    priceAnimationClass: import("vue").Ref<string, string>;
    refreshQuote: () => void;
    toggleAutoRefresh: (enabled: boolean) => void;
    formatNumber: (value: number | undefined, decimals: number, defaultValue?: string) => string;
    formatChange: (change: number | undefined) => string;
    formatChangePercent: (changePercent: number | undefined) => string;
    formatVolume: (volume: number | undefined) => string;
    formatTurnover: (turnover: number | undefined) => string;
    formatUpdateTime: (timeString: string | undefined) => string;
};
