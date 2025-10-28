/**
 * 主力追踪相关类型定义
 */
export interface MainFundsFlowData {
    netInflow: {
        amount: string;
        ratio: string;
        trend: string;
    };
    buySellData: {
        buyAmount: string;
        sellAmount: string;
        buyRatio: string;
        sellRatio: string;
    };
    positionChange: {
        changeAmount: string;
        changeRatio: string;
        direction: string;
    };
}
interface SummaryTableData {
    dates: string[];
    institutionCounts: string[];
    totalHoldings: string[];
    changes: string[];
    ratios: string[];
    fundHoldings: string[];
    fundRatios: string[];
    latestInstitutionCount: string;
    latestTotalHolding: string;
}
interface DetailsTableData {
    headers: string[];
    rows: any[][];
}
export interface InstitutionalHoldingsData {
    institutions: Array<{
        name: string;
        shares: string;
        ratio: string;
        change: string;
        changeRatio: string;
        marketValue: string;
    }>;
    totalInstitutionalRatio: string;
    institutionalTrend: string;
    summaryData?: SummaryTableData | DetailsTableData;
}
export interface MainFundsDistributionData {
    timeDistribution: Array<{
        period: string;
        inflow: string;
        outflow: string;
        netFlow: string;
    }>;
    priceDistribution: Array<{
        priceRange: string;
        volume: string;
        amount: string;
        ratio: string;
    }>;
}
export interface NorthboundFundsData {
    funds: Array<{
        name: string;
        shares: string;
        ratio: string;
        change: string;
        changeRatio: string;
        marketValue: string;
    }>;
    totalShares: string;
    totalRatio: string;
    summaryData?: {
        dataRows: Array<{
            date: string;
            shares: string;
            ratio: string;
            changeShares: string;
            changeRatio: string;
            stockPrice: string;
            volume: string;
        }>;
        latestShares: string;
        latestRatio: string;
        latestChangeShares: string;
        latestChangeRatio: string;
        latestStockPrice: string;
        latestVolume: string;
    };
}
export interface MainFundsTrackingData {
    fundsFlow: MainFundsFlowData | null;
    institutionalHoldings: InstitutionalHoldingsData | null;
    fundsDistribution: MainFundsDistributionData | null;
    northboundFunds: NorthboundFundsData | null;
    updateTime: string;
    summary: string;
}
export interface MainFundsTrackingProps {
    symbol?: string;
    market?: 'SH' | 'SZ';
    limit?: number;
}
export {};
