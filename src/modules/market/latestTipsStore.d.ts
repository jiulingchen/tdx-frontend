export interface LatestTipsState {
    latestTips: Record<string, any>;
    loading: {
        latestTips: boolean;
    };
    errors: {
        latestTips: string | null;
    };
}
export declare const useLatestTipsStore: import("pinia").StoreDefinition<"latestTips", LatestTipsState, {
    getLatestTips: (state: {
        latestTips: Record<string, any>;
        loading: {
            latestTips: boolean;
        };
        errors: {
            latestTips: string | null;
        };
    } & import("pinia").PiniaCustomStateProperties<LatestTipsState>) => (symbol: string) => any;
}, {
    /**
     * 获取最新提示数据
     */
    fetchLatestTips(symbol: string, market?: "SH" | "SZ"): Promise<import("./latestTipsParser").LatestTipsData | null>;
    invalidateSymbol(symbol: string): void;
    clearAll(): void;
}>;
