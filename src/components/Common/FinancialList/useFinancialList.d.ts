import type { FinancialListProps, FinancialListEmits, FinancialItem } from './types';
export declare function useFinancialList(props: FinancialListProps, emit: FinancialListEmits): {
    localListMarket: import("vue").Ref<"SH" | "SZ", "SH" | "SZ">;
    searchKeyword: import("vue").Ref<string, string>;
    onMarketChange: (value: "SH" | "SZ") => void;
    onPageChange: (page: number) => void;
    onSizeChange: (size: number) => void;
    handleSearch: () => void;
    handleRefresh: () => void;
    viewDetails: (item: FinancialItem) => void;
};
