/**
 * 经营分析相关类型定义
 */
export interface MainBusinessData {
    businessScope: string;
    mainBusiness?: string;
    businessModel?: string;
    marketPosition?: string;
    competitiveAdvantage?: string;
}
export interface BusinessCompositionData {
    revenueComposition: Array<{
        business: string;
        revenue: string;
        ratio: string;
        growth: string;
    }>;
    profitComposition: Array<{
        business: string;
        profit: string;
        ratio: string;
        margin: string;
        cost?: string;
        costRatio?: string;
    }>;
    analysis: string;
    timePeriods?: Array<{
        date: string;
        dimensions: {
            industry: Array<{
                business: string;
                revenue: string;
                revenueRatio: string;
                cost: string;
                costRatio: string;
                profit: string;
                profitRatio: string;
                margin: string;
            }>;
            product: Array<{
                business: string;
                revenue: string;
                revenueRatio: string;
                cost: string;
                costRatio: string;
                profit: string;
                profitRatio: string;
                margin: string;
            }>;
            region: Array<{
                business: string;
                revenue: string;
                revenueRatio: string;
                cost: string;
                costRatio: string;
                profit: string;
                profitRatio: string;
                margin: string;
            }>;
        };
    }>;
}
export interface BusinessInvestmentData {
    investmentProjects: Array<{
        project: string;
        amount: string;
        progress: string;
        return: string;
    }>;
    investmentStrategy: string;
    riskAssessment: string;
    futurePlans: string;
    businessReports?: Array<{
        period: string;
        overallSituation: string;
        outlook: string;
        keyMetrics?: Array<{
            name: string;
            value: string;
            unit?: string;
            change?: string;
        }>;
    }>;
}
export interface RelatedCompaniesData {
    companies: Array<{
        name: string;
        revenue: string;
        profit: string;
        totalAssets: string;
    }>;
    summary: string;
}
export interface BusinessAnalysisData {
    mainBusiness: MainBusinessData | null;
    businessComposition: BusinessCompositionData | null;
    businessInvestment: BusinessInvestmentData | null;
    relatedCompanies: RelatedCompaniesData | null;
}
export interface BusinessAnalysisProps {
    symbol?: string;
    market?: 'SH' | 'SZ';
    limit?: number;
}
