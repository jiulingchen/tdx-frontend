import type { GenericListProps, GenericListEmits, GenericItem } from './types';
export declare function useGenericList(props: GenericListProps, emit: GenericListEmits): {
    localListMarket: import("vue").Ref<"SH" | "SZ", "SH" | "SZ">;
    searchKeyword: import("vue").Ref<string, string>;
    onMarketChange: (value: "SH" | "SZ") => void;
    handleFetchList: () => void;
    onPageChange: (page: number) => void;
    onSizeChange: (size: number) => void;
    handleSearch: () => void;
    handleRefresh: () => void;
    viewDetails: (item: GenericItem) => void;
};
