export interface CompanyMarketData {
    rank: number;
    code: string;
    name: string;
    change5d: number;
    change20d: number;
    change60d: number;
    change120d: number;
    peRatio: number;
}
export interface CompanyMarketCapData {
    rank: number;
    code: string;
    name: string;
    price: number;
    circulatingShares: string;
    totalShares: string;
    circulatingMarketCap: string;
    totalMarketCap: string;
}
export interface CompanyFinancialData {
    rank: number;
    code: string;
    name: string;
    earningsPerShare: number;
    netAssetsPerShare: number;
    revenue: string;
    operatingProfit: string;
    netProfit: string;
}
export interface CompanyGrowthData {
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
}
export interface CompanyProfitabilityData {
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
}
export interface IndustryComparison {
    companyName: string;
    totalShares: string;
    circulatingShares: string;
    totalAssets: string;
    totalAssetsRank: number;
    revenue: string;
    revenueRank: number;
    profitGrowthRate: number;
    profitGrowthRank: number;
}
export interface IndustryAverage {
    totalShares: string;
    circulatingShares: string;
    totalAssets: string;
    revenue: string;
    profitGrowthRate: number;
}
export interface RelativeIndustryComparison {
    companyName: string;
    totalShares: string;
    circulatingShares: string;
    totalAssets: string;
    revenue: string;
    profitGrowthRate: number;
    industryAverage: IndustryAverage;
    relativeToAverage: {
        totalSharesPercent: number;
        circulatingSharesPercent: number;
        totalAssetsPercent: number;
        revenuePercent: number;
        profitGrowthRatePercent: number;
    };
}
export interface IndustryPositionData {
    industryInfo: {
        industry: string;
        totalCompanies: number;
    };
    marketData: {
        date: string;
        companies: readonly CompanyMarketData[];
    };
    marketCapData: {
        date: string;
        companies: readonly CompanyMarketCapData[];
    };
    financialData: {
        date: string;
        companies: readonly CompanyFinancialData[];
    };
    growthData: {
        date: string;
        companies: readonly CompanyGrowthData[];
        industryComparison: IndustryComparison;
        industryAverage: IndustryAverage;
        relativeComparison: RelativeIndustryComparison;
    };
    profitabilityData: {
        date: string;
        companies: readonly CompanyProfitabilityData[];
        industryComparison: IndustryComparison;
        industryAverage: IndustryAverage;
        relativeComparison: RelativeIndustryComparison;
    };
}
export interface IndustryPositionProps {
    symbol?: string;
    market?: 'SH' | 'SZ';
    limit?: number;
}
