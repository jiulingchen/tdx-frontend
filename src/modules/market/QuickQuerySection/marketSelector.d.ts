export interface MarketSelectorProps {
    modelValue?: 'SH' | 'SZ';
}
export declare function useMarketSelector(props: MarketSelectorProps, emit: any): {
    localQueryMarket: import("vue").Ref<"SH" | "SZ", "SH" | "SZ">;
    onMarketChange: (value: string) => void;
};
