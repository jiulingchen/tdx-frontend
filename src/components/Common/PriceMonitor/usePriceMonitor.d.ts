export interface MonitoredSymbol {
    symbol: string;
    market: 'SH' | 'SZ';
    name?: string;
    isCb?: boolean;
    isEtf?: boolean;
}
export interface PriceMonitorOptions {
    storageKey?: string;
    autoRefreshInterval?: number;
    isCbMode?: boolean;
    isEtfMode?: boolean;
}
export declare function usePriceMonitor(options?: PriceMonitorOptions): {
    showAddForm: import("vue").Ref<boolean, boolean>;
    newSymbol: import("vue").Ref<string, string>;
    newMarket: import("vue").Ref<"SH" | "SZ", "SH" | "SZ">;
    refreshing: import("vue").Ref<boolean, boolean>;
    loading: import("vue").Ref<boolean, boolean>;
    monitoredSymbols: import("vue").ComputedRef<{
        symbol: string;
        market: "SH" | "SZ";
        name?: string | undefined;
        isCb?: boolean | undefined;
        isEtf?: boolean | undefined;
    }[]>;
    addSymbol: () => void;
    addSymbolToList: () => void;
    cancelAdd: () => void;
    removeSymbol: (symbol: string) => void;
    refreshAll: () => Promise<void>;
    startAutoRefresh: () => void;
    stopAutoRefresh: () => void;
};
