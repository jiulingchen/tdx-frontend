/**
 * 行业地位模块
 * 提供行业地位数据的获取、解析和展示功能
 */
import type { IndustryPositionData, CompanyMarketData, CompanyMarketCapData, CompanyFinancialData, CompanyGrowthData, CompanyProfitabilityData } from './types/industryPositionTypes';
/**
 * 行业地位数据管理
 */
export declare const useIndustryPositionStore: () => {
    data: Readonly<import("vue").Ref<{
        readonly industryInfo: {
            readonly industry: string;
            readonly totalCompanies: number;
        };
        readonly marketData: {
            readonly date: string;
            readonly companies: readonly {
                readonly rank: number;
                readonly code: string;
                readonly name: string;
                readonly change5d: number;
                readonly change20d: number;
                readonly change60d: number;
                readonly change120d: number;
                readonly peRatio: number;
            }[];
        };
        readonly marketCapData: {
            readonly date: string;
            readonly companies: readonly {
                readonly rank: number;
                readonly code: string;
                readonly name: string;
                readonly price: number;
                readonly circulatingShares: string;
                readonly totalShares: string;
                readonly circulatingMarketCap: string;
                readonly totalMarketCap: string;
            }[];
        };
        readonly financialData: {
            readonly date: string;
            readonly companies: readonly {
                readonly rank: number;
                readonly code: string;
                readonly name: string;
                readonly earningsPerShare: number;
                readonly netAssetsPerShare: number;
                readonly revenue: string;
                readonly operatingProfit: string;
                readonly netProfit: string;
            }[];
        };
        readonly growthData: {
            readonly date: string;
            readonly companies: readonly {
                readonly code: string;
                readonly name: string;
                readonly totalShares: string;
                readonly circulatingShares: string;
                readonly totalAssets: string;
                readonly totalAssetsRank: number;
                readonly revenue: string;
                readonly revenueRank: number;
                readonly profitGrowthRate: number;
                readonly profitGrowthRank: number;
            }[];
            readonly industryComparison: {
                readonly companyName: string;
                readonly totalShares: string;
                readonly circulatingShares: string;
                readonly totalAssets: string;
                readonly totalAssetsRank: number;
                readonly revenue: string;
                readonly revenueRank: number;
                readonly profitGrowthRate: number;
                readonly profitGrowthRank: number;
            };
            readonly industryAverage: {
                readonly totalShares: string;
                readonly circulatingShares: string;
                readonly totalAssets: string;
                readonly revenue: string;
                readonly profitGrowthRate: number;
            };
            readonly relativeComparison: {
                readonly companyName: string;
                readonly totalShares: string;
                readonly circulatingShares: string;
                readonly totalAssets: string;
                readonly revenue: string;
                readonly profitGrowthRate: number;
                readonly industryAverage: {
                    readonly totalShares: string;
                    readonly circulatingShares: string;
                    readonly totalAssets: string;
                    readonly revenue: string;
                    readonly profitGrowthRate: number;
                };
                readonly relativeToAverage: {
                    readonly totalSharesPercent: number;
                    readonly circulatingSharesPercent: number;
                    readonly totalAssetsPercent: number;
                    readonly revenuePercent: number;
                    readonly profitGrowthRatePercent: number;
                };
            };
        };
        readonly profitabilityData: {
            readonly date: string;
            readonly companies: readonly {
                readonly code: string;
                readonly name: string;
                readonly grossMargin: number;
                readonly grossMarginRank: number;
                readonly netMargin: number;
                readonly netMarginRank: number;
                readonly roe: number;
                readonly roeRank: number;
                readonly earningsPerShare: number;
                readonly earningsPerShareRank: number;
            }[];
            readonly industryComparison: {
                readonly companyName: string;
                readonly totalShares: string;
                readonly circulatingShares: string;
                readonly totalAssets: string;
                readonly totalAssetsRank: number;
                readonly revenue: string;
                readonly revenueRank: number;
                readonly profitGrowthRate: number;
                readonly profitGrowthRank: number;
            };
            readonly industryAverage: {
                readonly totalShares: string;
                readonly circulatingShares: string;
                readonly totalAssets: string;
                readonly revenue: string;
                readonly profitGrowthRate: number;
            };
            readonly relativeComparison: {
                readonly companyName: string;
                readonly totalShares: string;
                readonly circulatingShares: string;
                readonly totalAssets: string;
                readonly revenue: string;
                readonly profitGrowthRate: number;
                readonly industryAverage: {
                    readonly totalShares: string;
                    readonly circulatingShares: string;
                    readonly totalAssets: string;
                    readonly revenue: string;
                    readonly profitGrowthRate: number;
                };
                readonly relativeToAverage: {
                    readonly totalSharesPercent: number;
                    readonly circulatingSharesPercent: number;
                    readonly totalAssetsPercent: number;
                    readonly revenuePercent: number;
                    readonly profitGrowthRatePercent: number;
                };
            };
        };
    } | null, {
        readonly industryInfo: {
            readonly industry: string;
            readonly totalCompanies: number;
        };
        readonly marketData: {
            readonly date: string;
            readonly companies: readonly {
                readonly rank: number;
                readonly code: string;
                readonly name: string;
                readonly change5d: number;
                readonly change20d: number;
                readonly change60d: number;
                readonly change120d: number;
                readonly peRatio: number;
            }[];
        };
        readonly marketCapData: {
            readonly date: string;
            readonly companies: readonly {
                readonly rank: number;
                readonly code: string;
                readonly name: string;
                readonly price: number;
                readonly circulatingShares: string;
                readonly totalShares: string;
                readonly circulatingMarketCap: string;
                readonly totalMarketCap: string;
            }[];
        };
        readonly financialData: {
            readonly date: string;
            readonly companies: readonly {
                readonly rank: number;
                readonly code: string;
                readonly name: string;
                readonly earningsPerShare: number;
                readonly netAssetsPerShare: number;
                readonly revenue: string;
                readonly operatingProfit: string;
                readonly netProfit: string;
            }[];
        };
        readonly growthData: {
            readonly date: string;
            readonly companies: readonly {
                readonly code: string;
                readonly name: string;
                readonly totalShares: string;
                readonly circulatingShares: string;
                readonly totalAssets: string;
                readonly totalAssetsRank: number;
                readonly revenue: string;
                readonly revenueRank: number;
                readonly profitGrowthRate: number;
                readonly profitGrowthRank: number;
            }[];
            readonly industryComparison: {
                readonly companyName: string;
                readonly totalShares: string;
                readonly circulatingShares: string;
                readonly totalAssets: string;
                readonly totalAssetsRank: number;
                readonly revenue: string;
                readonly revenueRank: number;
                readonly profitGrowthRate: number;
                readonly profitGrowthRank: number;
            };
            readonly industryAverage: {
                readonly totalShares: string;
                readonly circulatingShares: string;
                readonly totalAssets: string;
                readonly revenue: string;
                readonly profitGrowthRate: number;
            };
            readonly relativeComparison: {
                readonly companyName: string;
                readonly totalShares: string;
                readonly circulatingShares: string;
                readonly totalAssets: string;
                readonly revenue: string;
                readonly profitGrowthRate: number;
                readonly industryAverage: {
                    readonly totalShares: string;
                    readonly circulatingShares: string;
                    readonly totalAssets: string;
                    readonly revenue: string;
                    readonly profitGrowthRate: number;
                };
                readonly relativeToAverage: {
                    readonly totalSharesPercent: number;
                    readonly circulatingSharesPercent: number;
                    readonly totalAssetsPercent: number;
                    readonly revenuePercent: number;
                    readonly profitGrowthRatePercent: number;
                };
            };
        };
        readonly profitabilityData: {
            readonly date: string;
            readonly companies: readonly {
                readonly code: string;
                readonly name: string;
                readonly grossMargin: number;
                readonly grossMarginRank: number;
                readonly netMargin: number;
                readonly netMarginRank: number;
                readonly roe: number;
                readonly roeRank: number;
                readonly earningsPerShare: number;
                readonly earningsPerShareRank: number;
            }[];
            readonly industryComparison: {
                readonly companyName: string;
                readonly totalShares: string;
                readonly circulatingShares: string;
                readonly totalAssets: string;
                readonly totalAssetsRank: number;
                readonly revenue: string;
                readonly revenueRank: number;
                readonly profitGrowthRate: number;
                readonly profitGrowthRank: number;
            };
            readonly industryAverage: {
                readonly totalShares: string;
                readonly circulatingShares: string;
                readonly totalAssets: string;
                readonly revenue: string;
                readonly profitGrowthRate: number;
            };
            readonly relativeComparison: {
                readonly companyName: string;
                readonly totalShares: string;
                readonly circulatingShares: string;
                readonly totalAssets: string;
                readonly revenue: string;
                readonly profitGrowthRate: number;
                readonly industryAverage: {
                    readonly totalShares: string;
                    readonly circulatingShares: string;
                    readonly totalAssets: string;
                    readonly revenue: string;
                    readonly profitGrowthRate: number;
                };
                readonly relativeToAverage: {
                    readonly totalSharesPercent: number;
                    readonly circulatingSharesPercent: number;
                    readonly totalAssetsPercent: number;
                    readonly revenuePercent: number;
                    readonly profitGrowthRatePercent: number;
                };
            };
        };
    } | null>>;
    loading: Readonly<import("vue").Ref<boolean, boolean>>;
    error: Readonly<import("vue").Ref<string | null, string | null>>;
    hasData: import("vue").ComputedRef<boolean>;
    industryInfo: import("vue").ComputedRef<{
        industry: string;
        totalCompanies: number;
    } | null>;
    marketData: import("vue").ComputedRef<{
        date: string;
        companies: readonly {
            rank: number;
            code: string;
            name: string;
            change5d: number;
            change20d: number;
            change60d: number;
            change120d: number;
            peRatio: number;
        }[];
    } | null>;
    marketCapData: import("vue").ComputedRef<{
        date: string;
        companies: readonly {
            rank: number;
            code: string;
            name: string;
            price: number;
            circulatingShares: string;
            totalShares: string;
            circulatingMarketCap: string;
            totalMarketCap: string;
        }[];
    } | null>;
    financialData: import("vue").ComputedRef<{
        date: string;
        companies: readonly {
            rank: number;
            code: string;
            name: string;
            earningsPerShare: number;
            netAssetsPerShare: number;
            revenue: string;
            operatingProfit: string;
            netProfit: string;
        }[];
    } | null>;
    growthData: import("vue").ComputedRef<{
        date: string;
        companies: readonly {
            code: string;
            name: string;
            totalShares: string;
            circulatingShares: string;
            totalAssets: string;
            totalAssetsRank: number;
            revenue: string;
            revenueRank: number;
            profitGrowthRate: number;
            profitGrowthRank: number;
        }[];
        industryComparison: {
            companyName: string;
            totalShares: string;
            circulatingShares: string;
            totalAssets: string;
            totalAssetsRank: number;
            revenue: string;
            revenueRank: number;
            profitGrowthRate: number;
            profitGrowthRank: number;
        };
        industryAverage: {
            totalShares: string;
            circulatingShares: string;
            totalAssets: string;
            revenue: string;
            profitGrowthRate: number;
        };
        relativeComparison: {
            companyName: string;
            totalShares: string;
            circulatingShares: string;
            totalAssets: string;
            revenue: string;
            profitGrowthRate: number;
            industryAverage: {
                totalShares: string;
                circulatingShares: string;
                totalAssets: string;
                revenue: string;
                profitGrowthRate: number;
            };
            relativeToAverage: {
                totalSharesPercent: number;
                circulatingSharesPercent: number;
                totalAssetsPercent: number;
                revenuePercent: number;
                profitGrowthRatePercent: number;
            };
        };
    } | null>;
    profitabilityData: import("vue").ComputedRef<{
        date: string;
        companies: readonly {
            code: string;
            name: string;
            grossMargin: number;
            grossMarginRank: number;
            netMargin: number;
            netMarginRank: number;
            roe: number;
            roeRank: number;
            earningsPerShare: number;
            earningsPerShareRank: number;
        }[];
        industryComparison: {
            companyName: string;
            totalShares: string;
            circulatingShares: string;
            totalAssets: string;
            totalAssetsRank: number;
            revenue: string;
            revenueRank: number;
            profitGrowthRate: number;
            profitGrowthRank: number;
        };
        industryAverage: {
            totalShares: string;
            circulatingShares: string;
            totalAssets: string;
            revenue: string;
            profitGrowthRate: number;
        };
        relativeComparison: {
            companyName: string;
            totalShares: string;
            circulatingShares: string;
            totalAssets: string;
            revenue: string;
            profitGrowthRate: number;
            industryAverage: {
                totalShares: string;
                circulatingShares: string;
                totalAssets: string;
                revenue: string;
                profitGrowthRate: number;
            };
            relativeToAverage: {
                totalSharesPercent: number;
                circulatingSharesPercent: number;
                totalAssetsPercent: number;
                revenuePercent: number;
                profitGrowthRatePercent: number;
            };
        };
    } | null>;
    setData: (data: IndustryPositionData) => void;
    parseAndSetData: (content: string) => void;
    clearData: () => void;
    getCompanySummary: (code: string) => {
        code: string;
        name: string;
        market: CompanyMarketData | null;
        marketCap: CompanyMarketCapData | null;
        financial: CompanyFinancialData | null;
        growth: CompanyGrowthData | null;
        profitability: CompanyProfitabilityData | null;
    } | null;
    getIndustryRankingStats: () => {
        totalCompanies: number;
        industry: string;
        topPerformers: {
            market: {
                rank: number;
                code: string;
                name: string;
                change5d: number;
                change20d: number;
                change60d: number;
                change120d: number;
                peRatio: number;
            }[];
            marketCap: {
                rank: number;
                code: string;
                name: string;
                price: number;
                circulatingShares: string;
                totalShares: string;
                circulatingMarketCap: string;
                totalMarketCap: string;
            }[];
            financial: {
                rank: number;
                code: string;
                name: string;
                earningsPerShare: number;
                netAssetsPerShare: number;
                revenue: string;
                operatingProfit: string;
                netProfit: string;
            }[];
            growth: {
                code: string;
                name: string;
                totalShares: string;
                circulatingShares: string;
                totalAssets: string;
                totalAssetsRank: number;
                revenue: string;
                revenueRank: number;
                profitGrowthRate: number;
                profitGrowthRank: number;
            }[];
            profitability: {
                code: string;
                name: string;
                grossMargin: number;
                grossMarginRank: number;
                netMargin: number;
                netMarginRank: number;
                roe: number;
                roeRank: number;
                earningsPerShare: number;
                earningsPerShareRank: number;
            }[];
        };
    } | null;
};
export * from './types/industryPositionTypes';
export { parseIndustryPosition } from './parsers/industryPositionParser';
