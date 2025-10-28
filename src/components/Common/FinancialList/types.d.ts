export interface FinancialItem {
    id?: string;
    symbol: string;
    name: string;
    market: string;
    change?: number;
    changePercent?: number;
    lastPrice?: number;
    [key: string]: any;
}
export interface FinancialListProps {
    title?: string;
    type?: 'stock' | 'cb' | 'etf';
    icon?: any;
    listMarket?: 'SH' | 'SZ';
    loading?: boolean;
    items?: FinancialItem[];
    page?: number;
    pageSize?: number;
    total?: number;
    searchPlaceholder?: string;
    showMarketSelector?: boolean;
    cardClass?: string;
}
export interface FinancialListEmits {
    (e: 'update:listMarket', value: 'SH' | 'SZ'): void;
    (e: 'fetch-list'): void;
    (e: 'page-change', page: number): void;
    (e: 'size-change', size: number): void;
    (e: 'search', keyword: string): void;
    (e: 'refresh'): void;
    (e: 'view-details', item: FinancialItem): void;
}
