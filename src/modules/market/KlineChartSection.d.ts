interface Props {
    symbol?: string;
    name?: string;
    kCategory?: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month';
    kAdjust?: 'none' | 'qfq' | 'hfq';
    bars?: any[];
    isDark?: boolean;
}
interface Emits {
    (e: 'update:kCategory', value: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'): void;
    (e: 'fetch-kline', symbol: string, market: string, category: string, adjust: string): void;
}
export declare function useKlineChartSection(props: Props, emit: Emits): {
    localKCategory: import("vue").Ref<"1m" | "5m" | "15m" | "30m" | "60m" | "day" | "week" | "month" | undefined, "1m" | "5m" | "15m" | "30m" | "60m" | "day" | "week" | "month" | undefined>;
    klineRef: import("vue").Ref<HTMLDivElement | null, HTMLDivElement | null>;
    onCategoryChange: (name: string) => void;
    renderKline: () => void;
};
export {};
