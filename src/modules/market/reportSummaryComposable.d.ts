import type { ReportSummary } from '@/modules/market/utils/financialDataParser';
export interface ReportSummaryProps {
    loading?: boolean;
    summary?: ReportSummary;
}
export declare function useReportSummary(props: ReportSummaryProps): {
    isAnnualDate: (date: string) => boolean;
    isQuarterlyDate: (date: string) => boolean;
    getAnnualData: (data: any[]) => any[];
    getQuarterlyData: (data: any[]) => any[];
    getAnnualDates: (data: any[]) => string[];
    getQuarterlyDates: (data: any[]) => string[];
    formatDateDisplay: (date: string) => string;
    getDateQuarter: (date: string) => "Q1" | "Q2" | "Q3" | "Q4";
    getValueClass: (value: number | string) => "neutral" | "positive" | "negative";
    formatNumber: (value: number | string) => string;
};
