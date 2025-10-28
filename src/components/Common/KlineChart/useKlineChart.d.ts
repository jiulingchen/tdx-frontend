export declare function useKlineChart(props: any, emit: any): {
    localKCategory: import("vue").Ref<any, any>;
    isChartReady: import("vue").Ref<boolean, boolean>;
    onCategoryChange: (name: string) => void;
    renderKline: (klineRef?: HTMLDivElement | null) => void;
    resizeChart: () => void;
};
