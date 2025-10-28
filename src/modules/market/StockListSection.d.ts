export interface StockItem {
    symbol: string;
    name: string;
    market: string;
}
export interface Props {
    listMarket?: 'SH' | 'SZ';
    loading?: boolean;
    items?: StockItem[];
    page?: number;
    pageSize?: number;
    total?: number;
}
export interface Emits {
    (e: 'update:listMarket', value: 'SH' | 'SZ'): void;
    (e: 'fetch-list'): void;
    (e: 'page-change', page: number): void;
    (e: 'size-change', size: number): void;
    (e: 'search', keyword: string): void;
    (e: 'refresh'): void;
    (e: 'view-details', stock: StockItem): void;
}
export declare const defaultProps: {
    listMarket: string;
    loading: boolean;
    items: () => never[];
    page: number;
    pageSize: number;
    total: number;
};
export declare function useStockListSection(props: Props, emit: (e: any, ...args: any[]) => void): {
    localListMarket: import("vue").Ref<"SH" | "SZ" | undefined, "SH" | "SZ" | undefined>;
    searchKeyword: import("vue").Ref<string, string>;
    onMarketChange: (value: string) => void;
    handleFetchList: () => void;
    onPageChange: (page: number) => void;
    onSizeChange: (size: number) => void;
    handleSearch: () => void;
    handleRefresh: () => void;
    viewStockDetails: (stock: StockItem) => void;
};
