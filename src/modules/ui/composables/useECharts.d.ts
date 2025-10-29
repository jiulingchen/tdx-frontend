export declare function useECharts(containerRef: any): {
    chartInstance: import("vue").Ref<any, any>;
    isInitialized: import("vue").Ref<boolean, boolean>;
    initChart: () => Promise<void>;
    setOption: (option: any) => void;
    resize: () => void;
    dispose: () => void;
};
