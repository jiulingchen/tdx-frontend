export interface MetricsSummaryProps {
    data: {
        title?: string;
        metrics?: Array<{
            label: string;
            value?: number | string | null;
            change?: number | null;
            description?: string;
            dividends?: Array<{
                amount?: number | null;
                recordDate?: string;
                exDate?: string;
                details?: string;
            }>;
        }>;
    };
}
export declare function useMetricsSummary(props: MetricsSummaryProps): {
    processedMetrics: import("vue").ComputedRef<{
        value: string | number | null | undefined;
        change: number | null | undefined;
        label: string;
        description?: string;
        dividends?: Array<{
            amount?: number | null;
            recordDate?: string;
            exDate?: string;
            details?: string;
        }>;
    }[]>;
    getMetricTileClass: (metric: any) => string[];
    isDividendMetric: (metric: any) => any;
    getValueClass: (value: any) => "" | "value-positive" | "value-negative";
    formatValue: (value: any) => any;
};
