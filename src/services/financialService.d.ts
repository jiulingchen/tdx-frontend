import { type FinancialIndicators, type ReportSummary, type SubjectChange, type RingAnalysisData } from '../utils/financialDataParser';
export interface FinancialData {
    symbol: string;
    market: string;
    count: number;
    items: FinancialItem[];
    timestamp?: string;
}
export interface FinancialItem {
    name: string;
    filename: string;
    start: number;
    length: number;
    content: string;
}
export interface ParsedFinancialContent {
    financialIndicators: FinancialIndicators;
    reportSummary: ReportSummary;
    subjectChanges: SubjectChange[];
    ringAnalysis: RingAnalysisData;
}
export declare const fetchFinancialData: (symbol: string, market?: string) => Promise<{
    data: FinancialData;
    content: ParsedFinancialContent;
}>;
