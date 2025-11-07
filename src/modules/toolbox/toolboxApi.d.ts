export declare const toolboxApi: {
    getDocsRoot(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    health(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getDataQuality(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getLogs(params?: {
        level?: string;
        limit?: number;
    }): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getSystemMetrics(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getTradingCalendar(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getMarketStatus(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getDataStatistics(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    searchSymbols(params: {
        keyword: string;
        limit?: number;
    }): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getMarketHours(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getMarketActivity(): Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export type ToolboxApi = typeof toolboxApi;
