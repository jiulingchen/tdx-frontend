import type { StockListProps, StockListEmits, StockItem } from '@/components/Common/StockList/types';
export declare function useStockList(props: StockListProps, emit: StockListEmits): {
    localListMarket: import("vue").Ref<"SH" | "SZ", "SH" | "SZ">;
    searchKeyword: import("vue").Ref<string, string>;
    onMarketChange: (value: "SH" | "SZ") => void;
    handleFetchList: () => void;
    onPageChange: (page: number) => void;
    onSizeChange: (size: number) => void;
    handleSearch: () => void;
    handleRefresh: () => void;
    viewDetails: (item: StockItem) => void;
};
