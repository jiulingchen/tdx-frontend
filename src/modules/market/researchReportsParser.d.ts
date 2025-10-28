export interface ResearchRatingData {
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
}
export interface ResearchSummaryData {
    summaries: {
        date: string;
        title: string;
        institution: string;
        rating: string;
        content: string;
    }[];
}
export interface ResearchActivityData {
    activities: {
        date: string;
        activity: string;
        participants: string;
        content: string;
    }[];
}
export interface ResearchReportsData {
    ratingData: ResearchRatingData;
    summaryData: ResearchSummaryData;
    activityData: ResearchActivityData;
}
/**
 * 解析研究报告内容
 * @param content 原始内容字符串
 * @returns 解析后的结构化数据
 */
export declare const parseResearchReports: (content: string) => ResearchReportsData | null;
/**
 * 智能解析API返回的研究报告数据
 * @param apiResponse API返回的完整响应
 * @returns 解析后的ResearchReportsData格式
 */
export declare function smartParseResearchReports(apiResponse: any): ResearchReportsData | null;
