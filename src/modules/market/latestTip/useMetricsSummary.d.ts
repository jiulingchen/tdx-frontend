import { type ComputedRef } from 'vue';
interface MetricItem {
    label?: string;
    value?: any;
    change?: any;
    dividends?: any[];
    [key: string]: any;
}
interface MetricsSummaryData {
    metricsSummary?: MetricItem[] | string[];
    metrics?: MetricItem[] | string[];
    [key: string]: any;
}
interface MetricsSummaryProps {
    data: MetricsSummaryData;
}
interface ProcessedMetric extends MetricItem {
    id: number;
}
export interface MetricsSummaryReturn {
    processedMetrics: ComputedRef<ProcessedMetric[]>;
    getMetricTileClass: (metric: MetricItem) => string[];
    getValueClass: (value: any) => string[];
    formatValue: (value: any) => string;
    isDividendMetric: (metric: MetricItem) => boolean;
}
export declare function useMetricsSummary(props: MetricsSummaryProps): MetricsSummaryReturn;
export {};
