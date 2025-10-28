import type { PeriodSelectorProps } from './types';
export declare function usePeriodSelector(props: PeriodSelectorProps, emit: any): {
    localKCategory: import("vue").Ref<"day" | "1m" | "5m" | "15m" | "30m" | "60m" | "week" | "month", "day" | "1m" | "5m" | "15m" | "30m" | "60m" | "week" | "month">;
    onCategoryChange: (value: "1m" | "5m" | "15m" | "30m" | "60m" | "day" | "week" | "month") => void;
};
