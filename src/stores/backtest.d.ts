export interface BacktestConfigPayload {
    date_range: {
        start: string;
        end: string;
    };
    symbols: string[];
    params: Record<string, any>;
}
export interface EquityPoint {
    t: string;
    equity: number;
    dd: number;
}
export interface Trade {
    ret: number;
    win: boolean;
}
export interface BacktestResultPayload {
    equity: EquityPoint[];
    trades: Trade[];
    metrics: {
        winRate: number;
        maxDD: number;
        annReturn: number;
        sharpe: number;
    };
}
export declare const useBacktestStore: import("pinia").StoreDefinition<"backtest", {
    config: BacktestConfigPayload | null;
    result: BacktestResultPayload | null;
}, {}, {
    runBacktest(cfg: BacktestConfigPayload): Promise<void>;
}>;
