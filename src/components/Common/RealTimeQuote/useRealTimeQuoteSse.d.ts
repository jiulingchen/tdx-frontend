/**
 * 实时报价组合式函数（使用SSE）
 * 完全依赖SSE进行数据接收，不使用HTTP轮询
 */
import type { RealTimeQuoteProps, RealTimeQuoteData } from './types';
/**
 * 实时报价组合式函数（使用SSE）
 */
export declare function useRealTimeQuoteSse(props: RealTimeQuoteProps): {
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
    priceChangeClass: import("vue").ComputedRef<"neutral" | "positive" | "negative">;
    priceAnimationClass: import("vue").Ref<string, string>;
    formatNumber: (value: number | undefined, decimals: number, defaultValue?: string) => string;
    formatChange: (change: number | undefined) => string;
    formatChangePercent: (changePercent: number | undefined) => string;
    formatVolume: (volume: number | undefined) => string;
    formatTurnover: (turnover: number | undefined) => string;
    formatUpdateTime: (timeString: string | undefined) => string;
    refreshQuote: () => void;
    isSseConnected: import("vue").Ref<boolean, boolean>;
};
