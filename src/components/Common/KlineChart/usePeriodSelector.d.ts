import type { PeriodSelectorProps } from './types';
export declare function usePeriodSelector(props: PeriodSelectorProps, emit: any): {
    localKCategory: import("vue").Ref<"1m" | "5m" | "15m" | "30m" | "60m" | "day" | "week" | "month", "1m" | "5m" | "15m" | "30m" | "60m" | "day" | "week" | "month">;
    onCategoryChange: (value: "1m" | "5m" | "15m" | "30m" | "60m" | "day" | "week" | "month") => void;
};
