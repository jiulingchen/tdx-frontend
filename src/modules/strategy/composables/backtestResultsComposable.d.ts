export declare function useBacktestResults(): {
    store: import("pinia").Store<"backtest", {
        config: import("@/stores/backtest").BacktestConfigPayload | null;
        result: import("@/stores/backtest").BacktestResultPayload | null;
    }, {}, {
        runBacktest(cfg: import("@/stores/backtest").BacktestConfigPayload): Promise<void>;
    }>;
    chartRef: import("vue").Ref<HTMLElement | null, HTMLElement | null>;
    ddRef: import("vue").Ref<HTMLElement | null, HTMLElement | null>;
    distRef: import("vue").Ref<HTMLElement | null, HTMLElement | null>;
    res: import("vue").ComputedRef<{
        equity: {
            t: string;
            equity: number;
            dd: number;
        }[];
        trades: {
            ret: number;
            win: boolean;
        }[];
        metrics: {
            winRate: number;
            maxDD: number;
            annReturn: number;
            sharpe: number;
        };
    } | null>;
    metrics: import("vue").ComputedRef<{
        winRate: number;
        maxDD: number;
        annReturn: number;
        sharpe: number;
    } | undefined>;
    render: () => void;
    resize: () => void;
};
