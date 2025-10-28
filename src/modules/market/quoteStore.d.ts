import type { Schemas } from '../../types/generated/api-types';
type Quote = Schemas.Quote;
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
export interface QuoteState {
    quotes: Record<string, Quote>;
    stockList: StockItem[];
    loading: Record<string, boolean>;
    errors: Record<string, string | null>;
    wsConnected: boolean;
}
export declare const useQuoteStore: import("pinia").StoreDefinition<"quote", QuoteState, {
    getQuote: (state: {
        quotes: Record<string, Quote>;
        stockList: {
            [x: string]: any;
            symbol: string;
            name: string;
            market: "SH" | "SZ";
            lastPrice?: number | undefined;
            change?: number | undefined;
            changePercent?: number | undefined;
            volume?: number | undefined;
            turnover?: number | undefined;
        }[];
        loading: Record<string, boolean>;
        errors: Record<string, string | null>;
        wsConnected: boolean;
    } & import("pinia").PiniaCustomStateProperties<QuoteState>) => (symbol: string, market?: "SH" | "SZ") => Quote | null;
}, {
    /**
     * 获取单只标的实时报价（HTTP方式）
     * 根据开发计划：/api/market/quote - 获取单只标的实时报价
     */
    fetchQuote(symbol: string, market?: "SH" | "SZ"): Promise<Schemas.Quote>;
    /**
     * 订阅单只标的实时报价（WebSocket方式）
     */
    subscribeQuote(symbol: string, market?: "SH" | "SZ"): void;
    /**
     * 取消订阅实时报价
     */
    unsubscribeQuote(): void;
    /**
     * 获取股票列表
     * API: /api/market/list
     * 功能: 股票代码、名称、市场分类
     * 参数: market, limit (可选)
     * 返回: 股票列表
     */
    fetchStockList(market?: "SZ" | "SH", limit?: number): Promise<{
        market: string;
        count: number;
        items: StockItem[];
    }>;
    startPollingQuote(symbol: string, market?: "SZ" | "SH", intervalMs?: number): void;
    invalidateSymbol(symbol: string, market?: "SH" | "SZ"): void;
    clearAll(): void;
    clearError(symbol: string, market?: "SH" | "SZ"): void;
}>;
export {};
