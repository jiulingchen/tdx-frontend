export interface StockSearchInputProps {
    modelValue?: string;
    market?: 'SH' | 'SZ';
    placeholder?: string;
}
export declare function useStockSearchInput(props: StockSearchInputProps, emit: any): {
    localQuerySymbol: import("vue").Ref<string, string>;
    onStockSelect: (item: any) => void;
    onInputChange: (value: string) => void;
    onClear: () => void;
};
