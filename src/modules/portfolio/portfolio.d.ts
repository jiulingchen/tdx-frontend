export interface PortfolioState {
    methods: string[];
    optimizing: boolean;
    result: any;
    error: string | null;
}
export declare const usePortfolioStore: import("pinia").StoreDefinition<"portfolio", PortfolioState, {}, {
    fetchMethods(): Promise<void>;
    optimizeRiskParity(body: Record<string, any>): Promise<void>;
}>;
