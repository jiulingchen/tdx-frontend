export interface StockItem {
    symbol: string;
    name: string;
    market: 'SH' | 'SZ';
    lastPrice?: number;
    change?: number;
    changePercent?: number;
    volume?: number;
    turnover?: number;
    [key: string]: any;
}
export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    size: number;
    pages: number;
}
/**
 * 市场数据服务
 */
export declare const marketService: {
    /**
     * 获取股票报价数据（HTTP方式）
     * API: /api/market/quote
     * 功能: 获取单只股票的实时报价数据
     * 参数: symbol, market
     * 返回: 股票报价数据
     */
    getQuote(symbol: string, market: "SH" | "SZ"): Promise<any>;
    /**
     * 订阅股票报价数据（WebSocket方式）
     * WebSocket: /api/market/ws/quote
     * 功能: 实时订阅单只股票的报价数据
     * 参数: symbol, market, callbacks
     */
    subscribeQuote(symbol: string, market: "SH" | "SZ", callbacks: any): import("./websocketService").MarketWebSocketService;
    /**
     * 取消订阅股票报价数据
     */
    unsubscribeQuote(): void;
    /**
     * 获取K线数据
     * API: /api/market/kline
     * 功能: 获取股票的K线图表数据
     * 参数: symbol, market, period, limit
     * 返回: K线数据列表
     */
    getKline(symbol: string, market: "SH" | "SZ", period?: string, limit?: number): Promise<any>;
    /**
     * 获取最新提示数据
     * API: /api/market/latest-tips
     * 功能: 获取股票的最新提示信息
     * 参数: symbol, market, limit
     * 返回: 最新提示数据列表
     */
    getLatestTips(symbol: string, market: "SH" | "SZ", limit?: number): Promise<any>;
    /**
     * 获取行业分析数据
     * API: /api/market/industry-analysis
     * 功能: 获取股票的行业分析信息
     * 参数: symbol, market, limit
     * 返回: 行业分析数据
     */
    getIndustryAnalysis(symbol: string, market: "SH" | "SZ", limit?: number): Promise<any>;
    /**
     * 获取市场概览数据
     * API: /api/market/list
     * 功能: 获取市场总体概览信息（深市和沪市股票数量等）
     * 返回: 市场概览数据
     */
    getMarketOverview(): Promise<{
        szCount: number;
        shCount: number;
        totalVolume: number;
        totalAmount: number;
    }>;
    /**
     * 获取公司大事数据
     * API: /api/market/company-events
     * 功能: 获取公司重要事件、公告等信息
     * 参数: symbol, market, limit
     * 返回: 公司大事数据列表
     */
    getCompanyEvents(symbol: string, market?: "SH" | "SZ", limit?: number): Promise<any>;
};
