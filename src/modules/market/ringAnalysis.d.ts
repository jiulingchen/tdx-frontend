import type { RingAnalysisData } from '@/utils/financialDataParser';
export interface RingAnalysisProps {
    loading?: boolean;
    analysis?: RingAnalysisData;
}
export declare function useRingAnalysis(props: RingAnalysisProps): {
    getAnalysisType: (type: string) => "warning" | "info" | "success" | "danger";
};
