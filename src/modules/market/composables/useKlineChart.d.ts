export declare function useKlineChart(symbol: string): {
    chartRef: import("vue").Ref<HTMLElement | null, HTMLElement | null>;
    initChart: () => void;
    renderChart: (period?: string) => void;
    destroyChart: () => void;
};
