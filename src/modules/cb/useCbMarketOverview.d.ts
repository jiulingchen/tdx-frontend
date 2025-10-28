export interface CbMarketOverview {
    totalCount: number;
    avgConversionPremium: number;
    avgBondYield: number;
    shCount?: number;
    szCount?: number;
    shPercentage?: number;
    totalChange?: number;
    premiumChange?: number;
    yieldChange?: number;
    topGainers: Array<{
        symbol: string;
        name: string;
        changePercent: number;
    }>;
    topLosers: Array<{
        symbol: string;
        name: string;
        changePercent: number;
    }>;
}
export declare function useCbMarketOverview(): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    overview: import("vue").Ref<{
        totalCount: number;
        avgConversionPremium: number;
        avgBondYield: number;
        shCount?: number | undefined;
        szCount?: number | undefined;
        shPercentage?: number | undefined;
        totalChange?: number | undefined;
        premiumChange?: number | undefined;
        yieldChange?: number | undefined;
        topGainers: {
            symbol: string;
            name: string;
            changePercent: number;
        }[];
        topLosers: {
            symbol: string;
            name: string;
            changePercent: number;
        }[];
    } | null, CbMarketOverview | {
        totalCount: number;
        avgConversionPremium: number;
        avgBondYield: number;
        shCount?: number | undefined;
        szCount?: number | undefined;
        shPercentage?: number | undefined;
        totalChange?: number | undefined;
        premiumChange?: number | undefined;
        yieldChange?: number | undefined;
        topGainers: {
            symbol: string;
            name: string;
            changePercent: number;
        }[];
        topLosers: {
            symbol: string;
            name: string;
            changePercent: number;
        }[];
    } | null>;
    hasData: import("vue").ComputedRef<boolean>;
    fetchOverview: () => Promise<void>;
    refresh: () => void;
};
