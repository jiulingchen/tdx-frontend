export declare const monitorApi: {
    getMetrics(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getOperationMetrics(operation: string): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getCacheStats(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    clearCache(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getSystemStatus(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    health(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getErrorSummary(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getRecentErrors(limit?: number): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getFactorErrors(factor_name: string): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getNullSummary(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    detectNulls(data_type: string): Promise<import("axios").AxiosResponse<any, any, {}>>;
    clearErrorLogs(): Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export type MonitorApi = typeof monitorApi;
