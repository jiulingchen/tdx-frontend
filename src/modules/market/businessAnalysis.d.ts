import type { BusinessAnalysisData, BusinessAnalysisProps } from './types/businessAnalysisTypes.js';
/**
 * 经营分析数据管理
 */
export declare function useBusinessAnalysis(props: BusinessAnalysisProps): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        mainBusiness: {
            businessScope: string;
            mainBusiness?: string | undefined;
            businessModel?: string | undefined;
            marketPosition?: string | undefined;
            competitiveAdvantage?: string | undefined;
        } | null;
        businessComposition: {
            revenueComposition: {
                business: string;
                revenue: string;
                ratio: string;
                growth: string;
            }[];
            profitComposition: {
                business: string;
                profit: string;
                ratio: string;
                margin: string;
                cost?: string | undefined;
                costRatio?: string | undefined;
            }[];
            analysis: string;
            timePeriods?: {
                date: string;
                dimensions: {
                    industry: {
                        business: string;
                        revenue: string;
                        revenueRatio: string;
                        cost: string;
                        costRatio: string;
                        profit: string;
                        profitRatio: string;
                        margin: string;
                    }[];
                    product: {
                        business: string;
                        revenue: string;
                        revenueRatio: string;
                        cost: string;
                        costRatio: string;
                        profit: string;
                        profitRatio: string;
                        margin: string;
                    }[];
                    region: {
                        business: string;
                        revenue: string;
                        revenueRatio: string;
                        cost: string;
                        costRatio: string;
                        profit: string;
                        profitRatio: string;
                        margin: string;
                    }[];
                };
            }[] | undefined;
        } | null;
        businessInvestment: {
            investmentProjects: {
                project: string;
                amount: string;
                progress: string;
                return: string;
            }[];
            investmentStrategy: string;
            riskAssessment: string;
            futurePlans: string;
            businessReports?: {
                period: string;
                overallSituation: string;
                outlook: string;
                keyMetrics?: {
                    name: string;
                    value: string;
                    unit?: string | undefined;
                    change?: string | undefined;
                }[] | undefined;
            }[] | undefined;
        } | null;
        relatedCompanies: {
            companies: {
                name: string;
                revenue: string;
                profit: string;
                totalAssets: string;
            }[];
            summary: string;
        } | null;
    } | null, BusinessAnalysisData | {
        mainBusiness: {
            businessScope: string;
            mainBusiness?: string | undefined;
            businessModel?: string | undefined;
            marketPosition?: string | undefined;
            competitiveAdvantage?: string | undefined;
        } | null;
        businessComposition: {
            revenueComposition: {
                business: string;
                revenue: string;
                ratio: string;
                growth: string;
            }[];
            profitComposition: {
                business: string;
                profit: string;
                ratio: string;
                margin: string;
                cost?: string | undefined;
                costRatio?: string | undefined;
            }[];
            analysis: string;
            timePeriods?: {
                date: string;
                dimensions: {
                    industry: {
                        business: string;
                        revenue: string;
                        revenueRatio: string;
                        cost: string;
                        costRatio: string;
                        profit: string;
                        profitRatio: string;
                        margin: string;
                    }[];
                    product: {
                        business: string;
                        revenue: string;
                        revenueRatio: string;
                        cost: string;
                        costRatio: string;
                        profit: string;
                        profitRatio: string;
                        margin: string;
                    }[];
                    region: {
                        business: string;
                        revenue: string;
                        revenueRatio: string;
                        cost: string;
                        costRatio: string;
                        profit: string;
                        profitRatio: string;
                        margin: string;
                    }[];
                };
            }[] | undefined;
        } | null;
        businessInvestment: {
            investmentProjects: {
                project: string;
                amount: string;
                progress: string;
                return: string;
            }[];
            investmentStrategy: string;
            riskAssessment: string;
            futurePlans: string;
            businessReports?: {
                period: string;
                overallSituation: string;
                outlook: string;
                keyMetrics?: {
                    name: string;
                    value: string;
                    unit?: string | undefined;
                    change?: string | undefined;
                }[] | undefined;
            }[] | undefined;
        } | null;
        relatedCompanies: {
            companies: {
                name: string;
                revenue: string;
                profit: string;
                totalAssets: string;
            }[];
            summary: string;
        } | null;
    } | null>;
    hasData: import("vue").ComputedRef<{
        businessScope: string;
        mainBusiness?: string | undefined;
        businessModel?: string | undefined;
        marketPosition?: string | undefined;
        competitiveAdvantage?: string | undefined;
    } | {
        revenueComposition: {
            business: string;
            revenue: string;
            ratio: string;
            growth: string;
        }[];
        profitComposition: {
            business: string;
            profit: string;
            ratio: string;
            margin: string;
            cost?: string | undefined;
            costRatio?: string | undefined;
        }[];
        analysis: string;
        timePeriods?: {
            date: string;
            dimensions: {
                industry: {
                    business: string;
                    revenue: string;
                    revenueRatio: string;
                    cost: string;
                    costRatio: string;
                    profit: string;
                    profitRatio: string;
                    margin: string;
                }[];
                product: {
                    business: string;
                    revenue: string;
                    revenueRatio: string;
                    cost: string;
                    costRatio: string;
                    profit: string;
                    profitRatio: string;
                    margin: string;
                }[];
                region: {
                    business: string;
                    revenue: string;
                    revenueRatio: string;
                    cost: string;
                    costRatio: string;
                    profit: string;
                    profitRatio: string;
                    margin: string;
                }[];
            };
        }[] | undefined;
    } | {
        investmentProjects: {
            project: string;
            amount: string;
            progress: string;
            return: string;
        }[];
        investmentStrategy: string;
        riskAssessment: string;
        futurePlans: string;
        businessReports?: {
            period: string;
            overallSituation: string;
            outlook: string;
            keyMetrics?: {
                name: string;
                value: string;
                unit?: string | undefined;
                change?: string | undefined;
            }[] | undefined;
        }[] | undefined;
    } | {
        companies: {
            name: string;
            revenue: string;
            profit: string;
            totalAssets: string;
        }[];
        summary: string;
    } | null>;
    mainBusinessData: import("vue").ComputedRef<{
        businessScope: string;
        mainBusiness?: string | undefined;
        businessModel?: string | undefined;
        marketPosition?: string | undefined;
        competitiveAdvantage?: string | undefined;
    } | null>;
    businessCompositionData: import("vue").ComputedRef<{
        revenueComposition: {
            business: string;
            revenue: string;
            ratio: string;
            growth: string;
        }[];
        profitComposition: {
            business: string;
            profit: string;
            ratio: string;
            margin: string;
            cost?: string | undefined;
            costRatio?: string | undefined;
        }[];
        analysis: string;
        timePeriods?: {
            date: string;
            dimensions: {
                industry: {
                    business: string;
                    revenue: string;
                    revenueRatio: string;
                    cost: string;
                    costRatio: string;
                    profit: string;
                    profitRatio: string;
                    margin: string;
                }[];
                product: {
                    business: string;
                    revenue: string;
                    revenueRatio: string;
                    cost: string;
                    costRatio: string;
                    profit: string;
                    profitRatio: string;
                    margin: string;
                }[];
                region: {
                    business: string;
                    revenue: string;
                    revenueRatio: string;
                    cost: string;
                    costRatio: string;
                    profit: string;
                    profitRatio: string;
                    margin: string;
                }[];
            };
        }[] | undefined;
    } | null>;
    businessInvestmentData: import("vue").ComputedRef<{
        investmentProjects: {
            project: string;
            amount: string;
            progress: string;
            return: string;
        }[];
        investmentStrategy: string;
        riskAssessment: string;
        futurePlans: string;
        businessReports?: {
            period: string;
            overallSituation: string;
            outlook: string;
            keyMetrics?: {
                name: string;
                value: string;
                unit?: string | undefined;
                change?: string | undefined;
            }[] | undefined;
        }[] | undefined;
    } | null>;
    relatedCompaniesData: import("vue").ComputedRef<{
        companies: {
            name: string;
            revenue: string;
            profit: string;
            totalAssets: string;
        }[];
        summary: string;
    } | null>;
    isInitialized: import("vue").Ref<boolean, boolean>;
    fetchData: (forceRefresh?: boolean) => Promise<void>;
    refreshData: () => void;
    preloadPopularStocks: () => Promise<void>;
};
