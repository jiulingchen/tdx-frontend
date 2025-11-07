export interface FinancialIndicator {
    name: string;
    values: Record<string, {
        value: number | string;
        unit?: string;
        change?: number;
    }>;
}
export interface FinancialIndicators {
    mainIndicators: FinancialIndicator[];
    solvencyIndicators: FinancialIndicator[];
    operationalIndicators: FinancialIndicator[];
    profitabilityIndicators: FinancialIndicator[];
    growthIndicators: FinancialIndicator[];
}
export interface ReportSummary {
    reportDate: string;
    balanceSheet: FinancialItemDetail[];
    incomeStatement: FinancialItemDetail[];
    cashFlowStatement: FinancialItemDetail[];
}
export interface FinancialItemDetail {
    name: string;
    values: Record<string, {
        value: number | string;
        unit?: string;
    }>;
}
export interface SubjectChange {
    title: string;
    description: string;
    date: string;
    source: string;
    type: string;
}
export interface RingAnalysisData {
    period: string;
    items: RingAnalysisItem[];
}
export interface RingAnalysisItem {
    title: string;
    description: string;
    date: string;
    source: string;
    type: string;
}
export declare const parseFinancialIndicators: (content: string) => FinancialIndicators;
export declare const parseReportSummary: (content: string) => ReportSummary;
export declare const parseSubjectChanges: (_content: string) => SubjectChange[];
export declare const parseRingAnalysis: (_content: string) => RingAnalysisData;
