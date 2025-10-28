import type { MonitoredSymbol } from './PriceMonitor.types';
export declare const usePriceMonitor: () => {
    showAddForm: import("vue").Ref<boolean, boolean>;
    newSymbol: import("vue").Ref<string, string>;
    newMarket: import("vue").Ref<"SH" | "SZ", "SH" | "SZ">;
    refreshing: import("vue").Ref<boolean, boolean>;
    monitoredSymbols: import("vue").Ref<{
        symbol: string;
        market: "SH" | "SZ";
    }[], MonitoredSymbol[] | {
        symbol: string;
        market: "SH" | "SZ";
    }[]>;
    addSymbol: () => void;
    addSymbolToList: () => void;
    cancelAdd: () => void;
    removeSymbol: (symbol: string) => void;
    refreshAll: () => Promise<void>;
};
