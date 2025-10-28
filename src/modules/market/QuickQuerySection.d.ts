export interface Props {
    querySymbol?: string;
    queryMarket?: 'SH' | 'SZ';
    loading?: boolean;
}
export interface Emits {
    (e: 'update:querySymbol', value: string): void;
    (e: 'update:queryMarket', value: 'SH' | 'SZ'): void;
    (e: 'query', symbol: string, market: 'SH' | 'SZ'): void;
    (e: 'clear'): void;
}
export declare const defaultProps: {
    querySymbol: string;
    queryMarket: string;
    loading: boolean;
};
export declare const useQuickQuerySection: (props: Props, emit: (e: any, ...args: any[]) => void) => {
    localQuerySymbol: import("vue").Ref<string, string>;
    localQueryMarket: import("vue").Ref<"SH" | "SZ", "SH" | "SZ">;
    onMarketChange: (value: string) => void;
    onStockSelect: (item: any) => void;
    handleQuery: () => void;
    clearQuery: () => void;
    setQuickQuery: (symbol: string, market: "SH" | "SZ") => void;
    onSymbolChange: (value: string) => void;
};
