import * as echarts from 'echarts';
export declare function useChart(): {
    elRef: import("vue").Ref<HTMLDivElement | null, HTMLDivElement | null>;
    setOption: (option: echarts.EChartsOption, replace?: boolean) => void;
    resize: () => void;
    dispose: () => void;
    readonly chart: echarts.ECharts | null;
};
