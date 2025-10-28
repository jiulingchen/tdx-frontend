import type { CbQueryParams, ConvertibleBondData, ConvertibleBondBasicInfo, ConvertibleBondQuote, CbHistoricalData, CbPaginationParams, CbPaginationResponse, ConvertibleBondListItem } from '../types/cbTypes';
/**
 * 可转债基础数据组合式函数
 */
export declare function useCbBasicData(props: CbQueryParams): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        symbol: string;
        name: string;
        underlyingSymbol: string;
        underlyingName: string;
        market: "SH" | "SZ";
        issueDate: string;
        maturityDate: string;
        issuePrice: number;
        faceValue: number;
        issueAmount: number;
        conversionPrice: number;
        conversionRatio: number;
        conversionStartDate: string;
        conversionEndDate: string;
        creditRating: string;
        ratingAgency: string;
        ratingDate: string;
    } | null, ConvertibleBondBasicInfo | {
        symbol: string;
        name: string;
        underlyingSymbol: string;
        underlyingName: string;
        market: "SH" | "SZ";
        issueDate: string;
        maturityDate: string;
        issuePrice: number;
        faceValue: number;
        issueAmount: number;
        conversionPrice: number;
        conversionRatio: number;
        conversionStartDate: string;
        conversionEndDate: string;
        creditRating: string;
        ratingAgency: string;
        ratingDate: string;
    } | null>;
    fetchData: (forceRefresh?: boolean) => Promise<void>;
    refresh: () => Promise<void>;
};
/**
 * 可转债行情数据组合式函数
 */
export declare function useCbQuoteData(props: CbQueryParams): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        symbol: string;
        name: string;
        market: "SH" | "SZ";
        lastPrice: number;
        change: number;
        changePercent: number;
        volume: number;
        turnover: number;
        open: number;
        high: number;
        low: number;
        prevClose: number;
        conversionPremium: number;
        bondYield: number;
        impliedVolatility: number;
        underlyingPrice: number;
        underlyingChange: number;
        underlyingChangePercent: number;
        updateTime: string;
    } | null, ConvertibleBondQuote | {
        symbol: string;
        name: string;
        market: "SH" | "SZ";
        lastPrice: number;
        change: number;
        changePercent: number;
        volume: number;
        turnover: number;
        open: number;
        high: number;
        low: number;
        prevClose: number;
        conversionPremium: number;
        bondYield: number;
        impliedVolatility: number;
        underlyingPrice: number;
        underlyingChange: number;
        underlyingChangePercent: number;
        updateTime: string;
    } | null>;
    fetchData: (forceRefresh?: boolean) => Promise<void>;
    refresh: () => Promise<void>;
};
/**
 * 可转债完整数据组合式函数
 */
export declare function useCbData(props: CbQueryParams): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        basicInfo: {
            symbol: string;
            name: string;
            underlyingSymbol: string;
            underlyingName: string;
            market: "SH" | "SZ";
            issueDate: string;
            maturityDate: string;
            issuePrice: number;
            faceValue: number;
            issueAmount: number;
            conversionPrice: number;
            conversionRatio: number;
            conversionStartDate: string;
            conversionEndDate: string;
            creditRating: string;
            ratingAgency: string;
            ratingDate: string;
        };
        quote: {
            symbol: string;
            name: string;
            market: "SH" | "SZ";
            lastPrice: number;
            change: number;
            changePercent: number;
            volume: number;
            turnover: number;
            open: number;
            high: number;
            low: number;
            prevClose: number;
            conversionPremium: number;
            bondYield: number;
            impliedVolatility: number;
            underlyingPrice: number;
            underlyingChange: number;
            underlyingChangePercent: number;
            updateTime: string;
        };
        conversionTerms: {
            symbol: string;
            conversionPrice: number;
            conversionRatio: number;
            conversionStartDate: string;
            conversionEndDate: string;
            priceAdjustmentClauses: {
                trigger: string;
                adjustment: string;
                effectiveDate: string;
                description: string;
            }[];
            conversionRestrictions: string[];
        };
        callTerms: {
            symbol: string;
            conditionalCall: {
                triggerPrice: number;
                triggerCondition: string;
                callPrice: number;
                callStartDate: string;
                callEndDate: string;
                noticeDays: number;
            };
            maturityCall: {
                callPrice: number;
                callDate: string;
                description: string;
            };
        };
        putTerms: {
            symbol: string;
            conditionalPut: {
                triggerPrice: number;
                triggerCondition: string;
                putPrice: number;
                putStartDate: string;
                putEndDate: string;
                noticeDays: number;
            };
            maturityPut: {
                putPrice: number;
                putDate: string;
                description: string;
            };
        };
    } | null, ConvertibleBondData | {
        basicInfo: {
            symbol: string;
            name: string;
            underlyingSymbol: string;
            underlyingName: string;
            market: "SH" | "SZ";
            issueDate: string;
            maturityDate: string;
            issuePrice: number;
            faceValue: number;
            issueAmount: number;
            conversionPrice: number;
            conversionRatio: number;
            conversionStartDate: string;
            conversionEndDate: string;
            creditRating: string;
            ratingAgency: string;
            ratingDate: string;
        };
        quote: {
            symbol: string;
            name: string;
            market: "SH" | "SZ";
            lastPrice: number;
            change: number;
            changePercent: number;
            volume: number;
            turnover: number;
            open: number;
            high: number;
            low: number;
            prevClose: number;
            conversionPremium: number;
            bondYield: number;
            impliedVolatility: number;
            underlyingPrice: number;
            underlyingChange: number;
            underlyingChangePercent: number;
            updateTime: string;
        };
        conversionTerms: {
            symbol: string;
            conversionPrice: number;
            conversionRatio: number;
            conversionStartDate: string;
            conversionEndDate: string;
            priceAdjustmentClauses: {
                trigger: string;
                adjustment: string;
                effectiveDate: string;
                description: string;
            }[];
            conversionRestrictions: string[];
        };
        callTerms: {
            symbol: string;
            conditionalCall: {
                triggerPrice: number;
                triggerCondition: string;
                callPrice: number;
                callStartDate: string;
                callEndDate: string;
                noticeDays: number;
            };
            maturityCall: {
                callPrice: number;
                callDate: string;
                description: string;
            };
        };
        putTerms: {
            symbol: string;
            conditionalPut: {
                triggerPrice: number;
                triggerCondition: string;
                putPrice: number;
                putStartDate: string;
                putEndDate: string;
                noticeDays: number;
            };
            maturityPut: {
                putPrice: number;
                putDate: string;
                description: string;
            };
        };
    } | null>;
    fetchData: (forceRefresh?: boolean) => Promise<void>;
    refresh: () => Promise<void>;
};
/**
 * 可转债历史数据组合式函数
 */
export declare function useCbHistoricalData(props: CbQueryParams & {
    startDate?: string;
    endDate?: string;
}): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        symbol: string;
        date: string;
        open: number;
        high: number;
        low: number;
        close: number;
        volume: number;
        turnover: number;
        conversionPremium: number;
        bondYield: number;
    }[], CbHistoricalData[] | {
        symbol: string;
        date: string;
        open: number;
        high: number;
        low: number;
        close: number;
        volume: number;
        turnover: number;
        conversionPremium: number;
        bondYield: number;
    }[]>;
    fetchData: (forceRefresh?: boolean) => Promise<void>;
    refresh: () => Promise<void>;
};
/**
 * 可转债列表数据组合式函数
 */
export declare function useCbListData(params: CbPaginationParams): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        items: {
            symbol: string;
            name: string;
            market: "SH" | "SZ";
            issue_date: string;
            list_date: string;
            issue_scale: string;
            credit_rating: string;
            underlyingSymbol?: string | undefined;
            underlyingName?: string | undefined;
            lastPrice?: number | undefined;
            changePercent?: number | undefined;
            conversionPremium?: number | undefined;
            bondYield?: number | undefined;
            volume?: number | undefined;
            updateTime?: string | undefined;
        }[];
        total?: number | undefined;
        count?: number | undefined;
        page: number;
        size: number;
        hasMore: boolean;
    } | null, CbPaginationResponse | {
        items: {
            symbol: string;
            name: string;
            market: "SH" | "SZ";
            issue_date: string;
            list_date: string;
            issue_scale: string;
            credit_rating: string;
            underlyingSymbol?: string | undefined;
            underlyingName?: string | undefined;
            lastPrice?: number | undefined;
            changePercent?: number | undefined;
            conversionPremium?: number | undefined;
            bondYield?: number | undefined;
            volume?: number | undefined;
            updateTime?: string | undefined;
        }[];
        total?: number | undefined;
        count?: number | undefined;
        page: number;
        size: number;
        hasMore: boolean;
    } | null>;
    fetchData: (forceRefresh?: boolean) => Promise<void>;
    refresh: () => Promise<void>;
};
/**
 * 可转债搜索组合式函数
 */
export declare function useCbSearch(): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    results: import("vue").Ref<{
        symbol: string;
        name: string;
        market: "SH" | "SZ";
        issue_date: string;
        list_date: string;
        issue_scale: string;
        credit_rating: string;
        underlyingSymbol?: string | undefined;
        underlyingName?: string | undefined;
        lastPrice?: number | undefined;
        changePercent?: number | undefined;
        conversionPremium?: number | undefined;
        bondYield?: number | undefined;
        volume?: number | undefined;
        updateTime?: string | undefined;
    }[], ConvertibleBondListItem[] | {
        symbol: string;
        name: string;
        market: "SH" | "SZ";
        issue_date: string;
        list_date: string;
        issue_scale: string;
        credit_rating: string;
        underlyingSymbol?: string | undefined;
        underlyingName?: string | undefined;
        lastPrice?: number | undefined;
        changePercent?: number | undefined;
        conversionPremium?: number | undefined;
        bondYield?: number | undefined;
        volume?: number | undefined;
        updateTime?: string | undefined;
    }[]>;
    search: (keyword: string, limit?: number) => Promise<void>;
    clearResults: () => void;
};
/**
 * 可转债市场概览组合式函数
 */
export declare function useCbMarketOverview(): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<any, any>;
    fetchData: (forceRefresh?: boolean) => Promise<void>;
    refresh: () => Promise<void>;
};
