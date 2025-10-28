export declare const portfolioApi: {
    getRiskParityMethods(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    optimizeRiskParity(body: Record<string, any>): Promise<import("axios").AxiosResponse<any, any, {}>>;
    getFactorPortfolioMethods(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    runFactorPortfolio(body: Record<string, any>): Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export type PortfolioApi = typeof portfolioApi;
