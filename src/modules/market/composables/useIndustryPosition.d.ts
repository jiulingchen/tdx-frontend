import type { IndustryPositionData } from '../types/industryPositionTypes';
/**
 * 行业地位数据管理组合式函数
 */
export declare function useIndustryPosition(): {
    rawData: Readonly<import("vue").Ref<string, string>>;
    parsedData: import("vue").Ref<{
        industryInfo: {
            industry: string;
            totalCompanies: number;
        };
        marketData: {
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
        };
        marketCapData: {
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
        };
        financialData: {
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
        };
        growthData: {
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
        };
        profitabilityData: {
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
        };
    } | null, IndustryPositionData | {
        industryInfo: {
            industry: string;
            totalCompanies: number;
        };
        marketData: {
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
        };
        marketCapData: {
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
        };
        financialData: {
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
        };
        growthData: {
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
        };
        profitabilityData: {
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
        };
    } | null>;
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
    parseData: (content: string) => void;
    parseDataAsync: (content: string) => Promise<void>;
    clearData: () => void;
    getCompanyData: (code: string) => {
        market: {
            rank: number;
            code: string;
            name: string;
            change5d: number;
            change20d: number;
            change60d: number;
            change120d: number;
            peRatio: number;
        } | undefined;
        marketCap: {
            rank: number;
            code: string;
            name: string;
            price: number;
            circulatingShares: string;
            totalShares: string;
            circulatingMarketCap: string;
            totalMarketCap: string;
        } | undefined;
        financial: {
            rank: number;
            code: string;
            name: string;
            earningsPerShare: number;
            netAssetsPerShare: number;
            revenue: string;
            operatingProfit: string;
            netProfit: string;
        } | undefined;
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
        } | undefined;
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
        } | undefined;
    } | null;
    getTopCompanies: (n?: number, type?: "market" | "marketCap" | "financial" | "growth" | "profitability") => {
        rank: number;
        code: string;
        name: string;
        change5d: number;
        change20d: number;
        change60d: number;
        change120d: number;
        peRatio: number;
    }[] | {
        rank: number;
        code: string;
        name: string;
        price: number;
        circulatingShares: string;
        totalShares: string;
        circulatingMarketCap: string;
        totalMarketCap: string;
    }[] | {
        rank: number;
        code: string;
        name: string;
        earningsPerShare: number;
        netAssetsPerShare: number;
        revenue: string;
        operatingProfit: string;
        netProfit: string;
    }[] | {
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
    }[] | {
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
    searchCompany: (keyword: string) => {
        code: string;
        name: string;
        type: string;
        rank?: number;
    }[];
};
