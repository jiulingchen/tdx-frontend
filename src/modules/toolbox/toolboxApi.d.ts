export declare const toolboxApi: {
    getDocsRoot(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    health(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    
    // 数据质量相关API
    getDataQuality(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    
    // 日志分析相关API
    getLogs(params?: { level?: string; limit?: number }): Promise<import("axios").AxiosResponse<any, any, {}>>;
    
    // 系统监控相关API
    getSystemMetrics(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    
    // 交易日历
    getTradingCalendar(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    
    // 市场状态
    getMarketStatus(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    
    // 数据统计
    getDataStatistics(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    
    // 符号搜索
    searchSymbols(params: { keyword: string; limit?: number }): Promise<import("axios").AxiosResponse<any, any, {}>>;
    
    // 市场交易时间
    getMarketHours(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    
    // 市场活跃度
    getMarketActivity(): Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export type ToolboxApi = typeof toolboxApi;