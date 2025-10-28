import type { ResearchReportsData } from './researchReportsParser';
interface ResearchReportsProps {
    symbol?: string;
    market?: 'SH' | 'SZ';
    limit?: number;
}
/**
 * 研究报告数据管理 - 高性能优化版
 */
export declare function useResearchReports(props: ResearchReportsProps): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        ratingData: {
            comprehensiveRating: {
                timePeriod: string;
                ratingIndex: number;
                comprehensiveRating: string;
                buyCount: number;
                overweightCount: number;
                neutralCount: number;
                underweightCount: number;
                sellCount: number;
            }[];
            researchReports: {
                date: string;
                institution: string;
                currentRating: string;
                previousRating: string;
                reportPrice: string;
                targetPrice: string;
            }[];
            earningsForecast: {
                date: string;
                institution: string;
                researcher: string;
                currentYear: string;
                year2025: string;
                year2026: string;
                year2027: string;
            }[];
            profitForecast: {
                date: string;
                institution: string;
                researcher: string;
                currentYear: string;
                year2025: string;
                year2026: string;
                year2027: string;
            }[];
            ratingExplanation: string;
        };
        summaryData: {
            summaries: {
                date: string;
                title: string;
                institution: string;
                rating: string;
                content: string;
            }[];
        };
        activityData: {
            activities: {
                date: string;
                activity: string;
                participants: string;
                content: string;
            }[];
        };
    } | null, ResearchReportsData | {
        ratingData: {
            comprehensiveRating: {
                timePeriod: string;
                ratingIndex: number;
                comprehensiveRating: string;
                buyCount: number;
                overweightCount: number;
                neutralCount: number;
                underweightCount: number;
                sellCount: number;
            }[];
            researchReports: {
                date: string;
                institution: string;
                currentRating: string;
                previousRating: string;
                reportPrice: string;
                targetPrice: string;
            }[];
            earningsForecast: {
                date: string;
                institution: string;
                researcher: string;
                currentYear: string;
                year2025: string;
                year2026: string;
                year2027: string;
            }[];
            profitForecast: {
                date: string;
                institution: string;
                researcher: string;
                currentYear: string;
                year2025: string;
                year2026: string;
                year2027: string;
            }[];
            ratingExplanation: string;
        };
        summaryData: {
            summaries: {
                date: string;
                title: string;
                institution: string;
                rating: string;
                content: string;
            }[];
        };
        activityData: {
            activities: {
                date: string;
                activity: string;
                participants: string;
                content: string;
            }[];
        };
    } | null>;
    fetchData: () => Promise<void>;
    hasData: import("vue").ComputedRef<boolean>;
    hasRatingData: import("vue").ComputedRef<boolean>;
    hasSummaryData: import("vue").ComputedRef<boolean>;
    hasActivityData: import("vue").ComputedRef<boolean>;
};
export declare function clearExpiredCache(): void;
export declare function clearAllCache(): void;
export {};
