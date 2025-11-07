export interface Props {
    querySymbol?: string;
    market?: 'SH' | 'SZ';
    loading?: boolean;
}
export interface Emits {
    (e: 'update:querySymbol', value: string): void;
    (e: 'update:market', value: 'SH' | 'SZ'): void;
    (e: 'query', symbol: string, market: 'SH' | 'SZ'): void;
    (e: 'clear'): void;
}
export declare const defaultProps: {
    querySymbol: string;
    market: string;
    loading: boolean;
};
export declare const useEtfQuickQuerySection: (props: Props, emit: (e: any, ...args: any[]) => void) => {
    localQuerySymbol: import("vue").Ref<string, string>;
    localMarket: import("vue").Ref<"SH" | "SZ", "SH" | "SZ">;
    onMarketChange: (value: string) => void;
    onEtfSelect: (item: any) => void;
    handleQuery: () => void;
    clearQuery: () => void;
    setQuickQuery: (symbol: string, market: "SH" | "SZ") => void;
};
