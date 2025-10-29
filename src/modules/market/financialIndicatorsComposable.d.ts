import type { FinancialIndicators } from '@/modules/market/utils/financialDataParser';
export interface FinancialIndicatorsProps {
    loading?: boolean;
    indicators?: FinancialIndicators;
}
export declare function useFinancialIndicators(props: FinancialIndicatorsProps): {
    hasIndicators: import("vue").ComputedRef<boolean | undefined>;
    isAnnualDate: (date: string) => boolean;
    isQuarterlyDate: (date: string) => boolean;
    getAnnualData: (indicators: any[]) => any[];
    getQuarterlyData: (indicators: any[]) => any[];
    getAnnualDates: (indicators: any[]) => string[];
    getQuarterlyDates: (indicators: any[]) => string[];
    formatDateDisplay: (date: string) => string;
    getDateQuarter: (date: string) => "Q1" | "Q2" | "Q3" | "Q4";
    getValueClass: (value: number | string) => "neutral" | "positive" | "negative";
    getChangeClass: (change: number) => "change-positive" | "change-negative" | "change-neutral";
    formatNumber: (value: number | string) => string;
    formatChange: (change: number) => string;
};
