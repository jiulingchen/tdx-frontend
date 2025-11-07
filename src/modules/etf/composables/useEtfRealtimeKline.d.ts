import type { Schemas } from '@/types/generated/api-types';
export interface UseEtfRealtimeKlineOptions {
    symbol?: string;
    market?: 'SH' | 'SZ';
    category?: string;
    limit?: number;
    enabled?: boolean;
}
export declare function useEtfRealtimeKline(options?: UseEtfRealtimeKlineOptions): {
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
    name: import("vue").Ref<string | undefined, string | undefined>;
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    wsConnected: import("vue").Ref<boolean, boolean>;
    symbol: import("vue").Ref<string, string>;
    market: import("vue").Ref<"SH" | "SZ", "SH" | "SZ">;
    category: import("vue").Ref<string, string>;
    limit: import("vue").Ref<number, number>;
    enabled: import("vue").Ref<boolean, boolean>;
    subscribe: () => void;
    unsubscribe: () => void;
    resubscribe: () => void;
    updateParams: (newSymbol?: string, newMarket?: "SH" | "SZ", newCategory?: string, newLimit?: number) => void;
    setEnabled: (enabled: boolean) => void;
};
