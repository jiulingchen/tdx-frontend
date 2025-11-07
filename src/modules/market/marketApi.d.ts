export declare const marketApi: {
    getShareholders(symbol: string, market: "SH" | "SZ", limit?: number): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getQuote(symbol: string, market: "SH" | "SZ"): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getKline(symbol: string, market: "SH" | "SZ", period?: string, limit?: number): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getBars(symbol: string, market: "SH" | "SZ", period?: string, limit?: number, adjust?: "none" | "qfq" | "hfq"): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getRealtimeBars(symbol: string, market: "SH" | "SZ", period?: string, limit?: number, adjust?: "none" | "qfq" | "hfq"): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getLatestTips(symbol: string, market: "SH" | "SZ", limit?: number): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getIndustryAnalysis(symbol: string, market: "SH" | "SZ", limit?: number): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getMarketOverview(): Promise<{
        szCount: any;
        shCount: any;
        totalVolume: number;
        totalAmount: number;
    } | {
        szCount: number;
        shCount: number;
        totalVolume: number;
        totalAmount: number;
    }>;
    getCompanyEvents(symbol: string, market: "SH" | "SZ", limit?: number): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getMainFundsTracking(symbol: string, market: "SH" | "SZ", limit?: number): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getInstitutionalHoldings(symbol: string, market: "SH" | "SZ", limit?: number): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getMultiMarketOhlcv(symbol: string, limit?: number): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getStockList(market?: "SZ" | "SH", limit?: number): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getStockListPaged(market?: "SZ" | "SH", page?: number, size?: number, sortBy?: string): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getCompanyProfile(symbol: string, market: "SH" | "SZ"): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getCapitalOperations(symbol: string, market: "SH" | "SZ", limit?: number): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getCapitalStructure(symbol: string, market: "SH" | "SZ", limit?: number): Promise<import("axios").AxiosResponse<any, any, {}>>;
    subscribeQuote(symbol: string, market: "SH" | "SZ", callbacks: any): import("./websocketService").MarketWebSocketService;
    unsubscribeQuote(): void;
};
export type MarketApi = typeof marketApi;
