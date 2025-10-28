import type { ResearchReportsData } from '../researchReportsParser';
export interface ResearchReportsProps {
    symbol?: string;
    market?: 'SH' | 'SZ';
    limit?: number;
}
export interface ResearchReportsApiResponse {
    symbol: string;
    market: string;
    count: number;
    items: Array<{
        name: string;
        filename: string;
        start: number;
        length: number;
        content: string;
    }>;
}
export interface ResearchReportsDataWithMeta extends ResearchReportsData {
    lastUpdated?: string;
    source?: string;
}
