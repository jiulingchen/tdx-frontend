import type { FinancialItem } from './types';
export declare function useFinancialTable(_props: {
    items?: FinancialItem[];
    loading?: boolean;
    type?: 'stock' | 'cb' | 'etf';
}, emit: (e: 'view-details', item: FinancialItem) => void): {
    tableRowClassName: () => string;
    onViewDetails: (item: FinancialItem) => void;
    getMarketTagType: (market: string) => "warning" | "info" | "success";
    getMarketDisplayName: (market: string) => string;
    formatPrice: (price: number | undefined) => string;
    getPriceChangeClass: (change: number | undefined) => "" | "up" | "down";
    formatChangePercent: (changePercent: number | undefined) => string;
};
