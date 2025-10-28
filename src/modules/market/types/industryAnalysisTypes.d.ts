export interface IndustryAnalysisData {
    content: string;
}
export interface IndustryAnalysisProps {
    symbol?: string;
    market?: 'SH' | 'SZ';
    limit?: number;
}
