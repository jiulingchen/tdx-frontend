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
    processedMetrics: any;
    getMetricTileClass: (metric: any) => string[];
    isDividendMetric: (metric: any) => any;
    getValueClass: (value: any) => "" | "value-positive" | "value-negative";
    formatValue: (value: any) => any;
};
