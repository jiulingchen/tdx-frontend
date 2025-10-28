export declare const strategyApi: {
    listModels(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    modelsDetail(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    run(body: Record<string, any>): Promise<import("axios").AxiosResponse<any, any, {}>>;
    reload(): Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export type StrategyApi = typeof strategyApi;
