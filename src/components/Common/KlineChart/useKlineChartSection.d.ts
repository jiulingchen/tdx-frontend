import type { KlineChartProps, KlineChartEmits } from './types';
export declare function useKlineChartSection(props: KlineChartProps, emit: KlineChartEmits): {
    localKCategory: import("vue").Ref<"day" | "1m" | "5m" | "15m" | "30m" | "60m" | "week" | "month" | undefined, "day" | "1m" | "5m" | "15m" | "30m" | "60m" | "week" | "month" | undefined>;
    klineRef: import("vue").Ref<HTMLDivElement | null, HTMLDivElement | null>;
    onCategoryChange: (name: string) => void;
    renderKline: () => void;
    chartBars: import("vue").ComputedRef<any[]>;
    wsBars: import("vue").ComputedRef<{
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
    wsLoading: import("vue").ComputedRef<boolean>;
    wsError: import("vue").ComputedRef<string | null>;
    wsConnected: import("vue").ComputedRef<boolean>;
    enableRealtime: import("vue").ComputedRef<boolean>;
};
