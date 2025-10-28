export declare function useKlineChartPreview(): {
    symbol: import("vue").Ref<string, string>;
    stockName: import("vue").Ref<string, string>;
    kCategory: import("vue").Ref<"day" | "1m" | "5m" | "15m" | "30m" | "60m" | "week" | "month", "day" | "1m" | "5m" | "15m" | "30m" | "60m" | "week" | "month">;
    klineData: import("vue").Ref<any[], any[]>;
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    hasData: import("vue").ComputedRef<boolean>;
    goBack: () => void;
    handleCategoryChange: (category: any) => void;
    fetchKlineData: () => Promise<void>;
};
