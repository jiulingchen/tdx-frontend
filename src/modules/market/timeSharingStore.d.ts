export interface TimeSharingState {
    timeSharing: Record<string, any[]>;
    loading: {
        timeSharing: boolean;
    };
    errors: {
        timeSharing: string | null;
    };
}
export declare const useTimeSharingStore: import("pinia").StoreDefinition<"timeSharing", TimeSharingState, {
    getTimeSharing: (state: {
        timeSharing: Record<string, any[]>;
        loading: {
            timeSharing: boolean;
        };
        errors: {
            timeSharing: string | null;
        };
    } & import("pinia").PiniaCustomStateProperties<TimeSharingState>) => (symbol: string) => any[];
}, {
    /**
     * 获取分时数据
     * 根据开发计划：/api/market/time-sharing - 获取分时数据
     */
    fetchTimeSharing(symbol: string, market?: "SH" | "SZ"): Promise<any>;
    startPollingTimeSharing(symbol: string, market?: "SH" | "SZ", intervalMs?: number): void;
    invalidateSymbol(symbol: string): void;
    clearAll(): void;
    clearError(): void;
}>;
