export interface MarginTradingData {
    records: {
        date: string;
        marginBalance: string;
        marginBuyAmount: string;
        shortBalance: string;
        shortSellAmount: string;
        totalBalance: string;
    }[];
}
export interface FundFlowData {
    records: {
        date: string;
        mainNetAmount: string;
        mainNetRatio: string;
        superLargeNetAmount: string;
        superLargeNetRatio: string;
        largeNetAmount: string;
        largeNetRatio: string;
    }[];
}
export interface PriceChangeData {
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
}
export interface BlockTradeData {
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
}
export interface DragonTigerListData {
    marginTradingData: MarginTradingData;
    fundFlowData: FundFlowData;
    priceChangeData: PriceChangeData;
    blockTradeData: BlockTradeData;
}
/**
 * 解析龙虎榜单内容
 * @param content 原始内容字符串
 * @returns 解析后的结构化数据
 */
export declare const parseDragonTigerList: (content: string) => DragonTigerListData | null;
/**
 * 智能解析API返回的龙虎榜单数据
 * @param apiResponse API返回的完整响应
 * @returns 解析后的DragonTigerListData格式
 */
export declare function smartParseDragonTigerList(apiResponse: any): DragonTigerListData | null;
