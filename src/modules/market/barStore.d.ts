import type { Schemas } from '../../types/generated/api-types';
type Bar = Schemas.Bar;
export interface BarState {
    bars: Record<string, Bar[]>;
    loading: {
        bars: boolean;
    };
    errors: {
        bars: string | null;
    };
}
export declare const useBarStore: import("pinia").StoreDefinition<"bar", BarState, {
    getBars: (state: {
        bars: Record<string, Bar[]>;
        loading: {
            bars: boolean;
        };
        errors: {
            bars: string | null;
        };
    } & import("pinia").PiniaCustomStateProperties<BarState>) => (symbol: string) => Bar[];
}, {
    /**
     * 获取历史K线数据
     * 根据开发计划：/api/market/bars - 获取历史K线数据
     */
    fetchBars(symbol: string, market?: "SH" | "SZ", period?: string, limit?: number, adjust?: "none" | "qfq" | "hfq"): Promise<any>;
    /**
     * 获取实时K线数据
     * 根据开发计划：/api/market/realtime-bars - 获取实时K线数据
     */
    fetchRealtimeBars(symbol: string, market?: "SH" | "SZ", period?: string, limit?: number, adjust?: "none" | "qfq" | "hfq"): Promise<any>;
    startPollingRealtimeBars(symbol: string, market?: "SH" | "SZ", period?: string, limit?: number, adjust?: "none" | "qfq" | "hfq", intervalMs?: number): void;
    stopPollingRealtimeBars(): void;
    /**
     * 获取多市场OHLCV数据
     * 根据开发计划：/api/multi-market/api/multi-market/ohlcv - 多市场OHLCV数据
     */
    fetchMultiMarketOhlcv(symbol: string, limit?: number): Promise<any>;
    startPollingBars(symbol: string, market?: "SH" | "SZ", period?: string, limit?: number, intervalMs?: number): void;
    stopPollingBars(): void;
    invalidateSymbol(symbol: string): void;
    clearAll(): void;
    clearError(): void;
}>;
export {};
