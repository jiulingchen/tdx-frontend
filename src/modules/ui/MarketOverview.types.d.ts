/**
 * 通用市场概览数据接口
 */
export interface MarketOverviewData {
    [key: string]: any;
}
/**
 * 股票市场概览数据接口
 */
export interface StockMarketOverviewData extends MarketOverviewData {
    szCount: number;
    shCount: number;
    totalVolume: number;
    totalAmount: number;
}
/**
 * 可转债市场概览数据接口
 */
export interface CbMarketOverviewData extends MarketOverviewData {
    totalCount: number;
    avgConversionPremium: number;
    avgBondYield: number;
    shCount?: number;
    szCount?: number;
    shPercentage?: number;
    totalChange?: number;
    premiumChange?: number;
    yieldChange?: number;
    topGainers?: Array<{
        symbol: string;
        name: string;
        changePercent: number;
    }>;
    topLosers?: Array<{
        symbol: string;
        name: string;
        changePercent: number;
    }>;
}
/**
 * ETF市场概览数据接口
 */
export interface EtfMarketOverviewData extends MarketOverviewData {
    totalCount: number;
    totalVolume: number;
    totalAmount: number;
    avgChangePercent: number;
    shCount?: number;
    szCount?: number;
}
