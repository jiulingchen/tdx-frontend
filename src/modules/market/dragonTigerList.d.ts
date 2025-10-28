import type { DragonTigerListData } from './dragonTigerListParser';
interface DragonTigerListProps {
    symbol?: string;
    market?: 'SH' | 'SZ';
    limit?: number;
}
/**
 * 龙虎榜单数据管理 - 高性能优化版
 */
export declare function useDragonTigerList(props: DragonTigerListProps): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        marginTradingData: {
            records: {
                date: string;
                marginBalance: string;
                marginBuyAmount: string;
                shortBalance: string;
                shortSellAmount: string;
                totalBalance: string;
            }[];
        };
        fundFlowData: {
            records: {
                date: string;
                mainNetAmount: string;
                mainNetRatio: string;
                superLargeNetAmount: string;
                superLargeNetRatio: string;
                largeNetAmount: string;
                largeNetRatio: string;
            }[];
        };
        priceChangeData: {
            priceChanges: {
                date: string;
                changeRatio: string;
                changeAmount: string;
                volume: string;
                turnover: string;
                reason: string;
            }[];
            consecutiveLimitUpDown: {
                date: string;
                consecutiveDays: string;
                limitType: string;
                volume: string;
                turnover: string;
            }[];
            buyRankings: {
                brokerName: string;
                buyAmount: string;
                sellAmount: string;
                netAmount: string;
            }[];
            sellRankings: {
                brokerName: string;
                buyAmount: string;
                sellAmount: string;
                netAmount: string;
            }[];
        };
        blockTradeData: {
            blockTrades: {
                date: string;
                price: string;
                volume: string;
                amount: string;
                buyer: string;
                seller: string;
                discountRatio: string;
            }[];
            blockTradeStats: {
                date: string;
                totalVolume: string;
                totalAmount: string;
                avgPrice: string;
                avgDiscountRatio: string;
            }[];
        };
    } | null, DragonTigerListData | {
        marginTradingData: {
            records: {
                date: string;
                marginBalance: string;
                marginBuyAmount: string;
                shortBalance: string;
                shortSellAmount: string;
                totalBalance: string;
            }[];
        };
        fundFlowData: {
            records: {
                date: string;
                mainNetAmount: string;
                mainNetRatio: string;
                superLargeNetAmount: string;
                superLargeNetRatio: string;
                largeNetAmount: string;
                largeNetRatio: string;
            }[];
        };
        priceChangeData: {
            priceChanges: {
                date: string;
                changeRatio: string;
                changeAmount: string;
                volume: string;
                turnover: string;
                reason: string;
            }[];
            consecutiveLimitUpDown: {
                date: string;
                consecutiveDays: string;
                limitType: string;
                volume: string;
                turnover: string;
            }[];
            buyRankings: {
                brokerName: string;
                buyAmount: string;
                sellAmount: string;
                netAmount: string;
            }[];
            sellRankings: {
                brokerName: string;
                buyAmount: string;
                sellAmount: string;
                netAmount: string;
            }[];
        };
        blockTradeData: {
            blockTrades: {
                date: string;
                price: string;
                volume: string;
                amount: string;
                buyer: string;
                seller: string;
                discountRatio: string;
            }[];
            blockTradeStats: {
                date: string;
                totalVolume: string;
                totalAmount: string;
                avgPrice: string;
                avgDiscountRatio: string;
            }[];
        };
    } | null>;
    retryCount: import("vue").Ref<number, number>;
    maxRetries: number;
    fetchData: (forceRefresh?: any) => Promise<void>;
    retry: () => Promise<void>;
    forceRefresh: () => Promise<void>;
    resetRetryCount: () => void;
    hasData: import("vue").ComputedRef<boolean>;
    hasMarginTradingData: import("vue").ComputedRef<boolean>;
    hasFundFlowData: import("vue").ComputedRef<boolean>;
    hasPriceChangeData: import("vue").ComputedRef<boolean>;
    hasBlockTradeData: import("vue").ComputedRef<boolean>;
};
export declare function clearExpiredCache(): void;
export {};
