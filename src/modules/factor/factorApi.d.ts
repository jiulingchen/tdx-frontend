export declare const factorApi: {
    listFactors(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getFactorInfo(factor_name: string): Promise<import("axios").AxiosResponse<any, any, {}>>;
    computeFactor(params: Record<string, any>): Promise<import("axios").AxiosResponse<any, any, {}>>;
    classifications(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    recommendations(): Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export type FactorApi = typeof factorApi;
