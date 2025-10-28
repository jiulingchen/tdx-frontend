export interface GenericItem {
    id?: string;
    symbol: string;
    name: string;
    market: string;
    [key: string]: any;
}
export interface ColumnConfig {
    key: string;
    label: string;
    width?: string | number;
    minWidth?: string | number;
    align?: 'left' | 'center' | 'right';
    sortable?: boolean;
    className?: string | ((value: any, row: any) => string);
    formatter?: (value: any, row?: any) => string;
}
export interface GenericListProps {
    title?: string;
    type?: 'stock' | 'cb' | 'etf';
    icon?: any;
    listMarket?: 'SH' | 'SZ';
    loading?: boolean;
    items?: GenericItem[];
    page?: number;
    pageSize?: number;
    total?: number;
    searchPlaceholder?: string;
    showMarketSelector?: boolean;
    cardClass?: string;
}
export interface GenericListEmits {
    (e: 'update:listMarket', value: 'SH' | 'SZ'): void;
    (e: 'fetch-list'): void;
    (e: 'page-change', page: number): void;
    (e: 'size-change', size: number): void;
    (e: 'search', keyword: string): void;
    (e: 'refresh'): void;
    (e: 'view-details', item: GenericItem): void;
}
