interface HoldingsData {
    headers?: string[];
    rows?: any[][];
    summary?: Array<{
        label: string;
        value: string;
        type?: 'positive' | 'negative' | 'neutral';
    }>;
    trends?: Array<{
        period: string;
        change: string;
        details: string[];
    }>;
    rawContent?: string;
}
interface InstitutionalHoldingsProps {
    data?: HoldingsData | any;
    importance?: string;
    date?: string;
    source?: string;
    originalContent?: string;
}
export declare const useInstitutionalHoldings: (props: InstitutionalHoldingsProps) => {
    holdingsData: import("vue").ComputedRef<any>;
    tableHeaders: import("vue").ComputedRef<any>;
    summaryData: import("vue").ComputedRef<any>;
    trendData: import("vue").ComputedRef<any>;
    hasAnyData: import("vue").ComputedRef<any>;
    getImportanceType: (importance: string) => string;
    getImportanceText: (importance: string) => string;
    formatDate: (d: any) => string;
    isNumeric: (val: unknown) => boolean;
    classifyNumeric: (val: unknown) => "num num-down" | "num num-up" | "num";
    getCellClass: (colIndex: number, cell: any) => "" | "cell-increase" | "cell-decrease" | "cell-new" | "cell-exit";
    getValueClass: (value: string) => "value-positive" | "value-negative" | "value-neutral";
    getTrendType: (change: string) => "info" | "success" | "danger";
    formatCellData: (cell: any) => any;
    shouldAnimateCell: (colIndex: number, cell: any) => boolean;
};
export { default as InstitutionalHoldings } from '@/components/Market/InstitutionalHoldings/InstitutionalHoldings.vue';
export type { default as InstitutionalHoldingsProps } from '@/components/Market/InstitutionalHoldings/InstitutionalHoldings.vue';
