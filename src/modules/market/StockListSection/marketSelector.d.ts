export interface MarketSelectorProps {
    modelValue?: 'SH' | 'SZ';
}
export declare function useMarketSelector(props: MarketSelectorProps, emit: any): {
    localMarket: import("vue").Ref<"SH" | "SZ", "SH" | "SZ">;
    onChange: (value: "SH" | "SZ") => void;
};
