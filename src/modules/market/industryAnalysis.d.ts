import type { IndustryAnalysisData } from './types/industryAnalysisTypes';
/**
 * 行业分析数据管理
 */
export declare function useIndustryAnalysis(): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        content: string;
    } | null, IndustryAnalysisData | {
        content: string;
    } | null>;
    fetchData: (symbol: string, market: "SH" | "SZ", limit?: number) => Promise<void>;
};
