import type { Schemas } from '@/types/generated/api-types';
export declare function useEtfMarket(): {
    klineBars: import("vue").Ref<{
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
    klineName: import("vue").Ref<string | undefined, string | undefined>;
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    queryParams: import("vue").Ref<{
        symbol: string;
        market: "SH" | "SZ";
        category: string;
        limit: number;
        adjust: "none" | "qfq" | "hfq";
    }, {
        symbol: string;
        market: "SH" | "SZ";
        category: string;
        limit: number;
        adjust: "none" | "qfq" | "hfq";
    } | {
        symbol: string;
        market: "SH" | "SZ";
        category: string;
        limit: number;
        adjust: "none" | "qfq" | "hfq";
    }>;
    hasData: import("vue").ComputedRef<boolean>;
    isEmpty: import("vue").ComputedRef<boolean>;
    fetchKlineData: (symbol: string, market: "SH" | "SZ", category?: string, limit?: number, adjust?: string) => Promise<void>;
    clearQuery: () => void;
    updateQuery: (newParams: Partial<{
        symbol: string;
        market: "SH" | "SZ";
        category: string;
        limit: number;
        adjust: "none" | "qfq" | "hfq";
    }>) => void;
};
