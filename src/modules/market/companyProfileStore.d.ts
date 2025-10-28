export interface CompanyProfileState {
    companyProfiles: Record<string, any>;
    loading: {
        companyProfile: boolean;
    };
    errors: {
        companyProfile: string | null;
    };
}
export declare const useCompanyProfileStore: import("pinia").StoreDefinition<"companyProfile", CompanyProfileState, {
    getCompanyProfile: (state: {
        companyProfiles: Record<string, any>;
        loading: {
            companyProfile: boolean;
        };
        errors: {
            companyProfile: string | null;
        };
    } & import("pinia").PiniaCustomStateProperties<CompanyProfileState>) => (symbol: string) => any;
}, {
    /**
     * 获取公司基本信息
     * 根据开发计划：/api/market/company-profile - 获取公司基本信息
     */
    fetchCompanyProfile(symbol: string, market?: "SH" | "SZ"): Promise<any>;
    invalidateSymbol(symbol: string): void;
    clearAll(): void;
    clearError(): void;
}>;
