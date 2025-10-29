import type { Schemas } from '@/types/generated/api-types';
interface UseCbRealtimeKlineOptions {
    symbol: string;
    market: 'SH' | 'SZ';
    period?: string;
    enabled?: boolean;
}
export declare function useCbRealtimeKline(options: UseCbRealtimeKlineOptions): {
    bars: import("vue").Ref<{
        symbol: string;
        market: "SH" | "SZ";
        category: string;
        time: string;
        open: number;
        high: number;
        low: number;
        close: number;
        volume: number;
        amount: number;
    }[], Schemas.Bar[] | {
        symbol: string;
        market: "SH" | "SZ";
        category: string;
        time: string;
        open: number;
        high: number;
        low: number;
        close: number;
        volume: number;
        amount: number;
    }[]>;
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    wsConnected: import("vue").Ref<boolean, boolean>;
    subscribe: () => void;
    unsubscribe: () => void;
    resubscribe: (newSymbol?: string, newMarket?: "SH" | "SZ", newPeriod?: string) => void;
    updateParams: (newSymbol?: string, newMarket?: "SH" | "SZ", newPeriod?: string) => void;
};
export {};
