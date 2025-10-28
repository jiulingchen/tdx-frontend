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
    items: T[];
    total: number;
    page: number;
    size: number;
    pages: number;
}
export interface StockListState {
    stockList: StockItem[];
    stockListPaged: PaginatedResponse<StockItem>;
    loading: {
        stockList: boolean;
    };
    errors: {
        stockList: string | null;
    };
}
export declare const useStockListStore: import("pinia").StoreDefinition<"stockList", StockListState, {}, {
    /**
     * 获取股票列表
     * API: /api/market/list
     * 功能: 股票代码、名称、市场分类
     * 参数: market, limit (可选)
     * 返回: 股票列表
     */
    fetchStockList(market?: "SH" | "SZ", limit?: number): Promise<{
        market: string;
        count: number;
        items: StockItem[];
    }>;
    /**
     * 获取分页股票列表
     * API: /api/market/list-paged
     * 功能: 支持分页的股票列表
     * 参数: market, page, size, sort_by
     * 返回: 分页结果 + 总数
     */
    fetchStockListPaged(market?: "SH" | "SZ", page?: number, size?: number, sortBy?: string): Promise<PaginatedResponse<StockItem>>;
    clearAll(): void;
    clearError(): void;
}>;
