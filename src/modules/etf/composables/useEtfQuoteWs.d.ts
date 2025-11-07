export interface UseEtfQuoteWsOptions {
    symbol?: string;
    market?: 'SH' | 'SZ';
    name?: string;
    enabled?: boolean;
}
export declare function useEtfQuoteWs(options: UseEtfQuoteWsOptions): {
    quoteData: import("vue").Ref<any, any>;
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    wsConnected: import("vue").Ref<boolean, boolean>;
    connect: () => void;
    disconnect: () => void;
    retry: () => void;
    updateParams: (newSymbol?: string, newMarket?: "SH" | "SZ", newName?: string, autoReconnect?: boolean) => void;
};
