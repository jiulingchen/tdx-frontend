export declare const factorApi: {
    listClassifications(): Promise<any>;
    profile(factor_name: string): Promise<any>;
    recommend(payload: Record<string, any>): Promise<any>;
};
