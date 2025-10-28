import type { StockItem } from '@/modules/market/market';
export type { StockItem };
export interface StockListProps {
    title?: string;
    searchPlaceholder?: string;
    listMarket?: 'SH' | 'SZ';
    loading?: boolean;
    items?: StockItem[];
    page?: number;
    pageSize?: number;
    total?: number;
    columns?: string[];
    cardClass?: string;
}
export interface StockListEmits {
    (e: 'update:listMarket', value: 'SH' | 'SZ'): void;
    (e: 'fetch-list'): void;
    (e: 'page-change', page: number): void;
    (e: 'size-change', size: number): void;
    (e: 'search', keyword: string): void;
    (e: 'refresh'): void;
    (e: 'view-details', item: StockItem): void;
}
