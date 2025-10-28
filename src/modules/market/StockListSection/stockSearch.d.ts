export interface StockSearchProps {
    modelValue?: string;
    placeholder?: string;
    loading?: boolean;
}
export declare function useStockSearch(props: StockSearchProps, emit: any): {
    localKeyword: import("vue").Ref<string, string>;
    onSearch: () => void;
};
