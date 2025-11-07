import type { Schemas } from '@/types/generated/api-types';
export interface MonitorItemCardProps {
    symbol: string;
    market: 'SH' | 'SZ';
    autoRefreshInterval?: number;
}
export declare const useMonitorItemCard: (props: MonitorItemCardProps) => {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    quote: import("vue").Ref<{
        symbol: string;
        market: "SH" | "SZ";
        name?: any;
        last: number;
        open: number;
        high: number;
        low: number;
        pre_close: number;
        volume: number;
        amount: number;
        timestamp: string;
    } | null, Schemas.Quote | {
        symbol: string;
        market: "SH" | "SZ";
        name?: any;
        last: number;
        open: number;
        high: number;
        low: number;
        pre_close: number;
        volume: number;
        amount: number;
        timestamp: string;
    } | null>;
    displayName: import("vue").Ref<string, string>;
    priceChangeClass: import("vue").ComputedRef<"neutral" | "positive" | "negative">;
    fetchStockName: () => Promise<void>;
    fetchQuote: () => Promise<void>;
    refreshQuote: () => Promise<void>;
    formatPrice: (price: number | undefined) => string;
    formatChange: (change: number | undefined) => string;
    formatChangePercent: (current: number | undefined, previous: number | undefined) => string;
    formatVolume: (volume: number | undefined) => string;
    formatAmount: (amount: number | undefined) => string;
    formatTimestamp: (timestamp: string | undefined) => string;
};
declare const _default: {
    useMonitorItemCard: (props: MonitorItemCardProps) => {
        loading: import("vue").Ref<boolean, boolean>;
        error: import("vue").Ref<string | null, string | null>;
        quote: import("vue").Ref<{
            symbol: string;
            market: "SH" | "SZ";
            name?: any;
            last: number;
            open: number;
            high: number;
            low: number;
            pre_close: number;
            volume: number;
            amount: number;
            timestamp: string;
        } | null, Schemas.Quote | {
            symbol: string;
            market: "SH" | "SZ";
            name?: any;
            last: number;
            open: number;
            high: number;
            low: number;
            pre_close: number;
            volume: number;
            amount: number;
            timestamp: string;
        } | null>;
        displayName: import("vue").Ref<string, string>;
        priceChangeClass: import("vue").ComputedRef<"neutral" | "positive" | "negative">;
        fetchStockName: () => Promise<void>;
        fetchQuote: () => Promise<void>;
        refreshQuote: () => Promise<void>;
        formatPrice: (price: number | undefined) => string;
        formatChange: (change: number | undefined) => string;
        formatChangePercent: (current: number | undefined, previous: number | undefined) => string;
        formatVolume: (volume: number | undefined) => string;
        formatAmount: (amount: number | undefined) => string;
        formatTimestamp: (timestamp: string | undefined) => string;
    };
};
export default _default;
