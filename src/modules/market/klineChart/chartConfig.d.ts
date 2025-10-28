/**
 * K线图配置生成器
 */
interface ChartProps {
    symbol?: string;
    name?: string;
}
export declare function createChartOptions(props: ChartProps, dates: string[], series: any[], isDark: boolean, localKCategory?: string): {
    title: {
        text: string;
        left: string;
        top: number;
        textStyle: {
            fontSize: number;
            fontWeight: string;
            color: string;
        };
    };
    tooltip: {
        trigger: string;
        axisPointer: {
            type: string;
        };
        formatter: (params: any) => string;
        transitionDuration: number;
        backgroundColor: string;
        borderColor: string;
        borderWidth: number;
        textStyle: {
            color: string;
        };
        padding: number;
        borderRadius: number;
        extraCssText: string;
    };
    axisPointer: {
        link: {
            xAxisIndex: string;
        }[];
        label: {
            backgroundColor: string;
            borderRadius: number;
            padding: number[];
            formatter: (params: any) => any;
        };
    };
    grid: ({
        left: string;
        right: string;
        height: string;
        show: boolean;
        borderColor: string;
        backgroundColor: string;
        borderWidth: number;
        shadowColor: string;
        shadowBlur: number;
        shadowOffsetX: number;
        shadowOffsetY: number;
        top?: undefined;
    } | {
        left: string;
        right: string;
        top: string;
        height: string;
        show: boolean;
        borderColor: string;
        backgroundColor: string;
        borderWidth: number;
        shadowColor: string;
        shadowBlur: number;
        shadowOffsetX: number;
        shadowOffsetY: number;
    })[];
    xAxis: ({
        type: string;
        data: string[];
        scale: boolean;
        boundaryGap: boolean;
        axisLine: {
            lineStyle: {
                color: string;
            };
        };
        axisLabel: {
            color: string;
            formatter: (val: string) => string;
        };
        splitLine: {
            show: boolean;
            lineStyle: {
                color: string;
            };
        };
        splitArea: {
            show: boolean;
            areaStyle: {
                color: string[];
            };
        };
        triggerEvent: boolean;
        gridIndex?: undefined;
        axisTick?: undefined;
    } | {
        type: string;
        gridIndex: number;
        data: string[];
        scale: boolean;
        boundaryGap: boolean;
        axisLine: {
            lineStyle: {
                color: string;
            };
        };
        axisLabel: {
            color: string;
            formatter: (val: string) => string;
        };
        splitLine: {
            show: boolean;
            lineStyle?: undefined;
        };
        axisTick: {
            show: boolean;
        };
        triggerEvent: boolean;
        splitArea?: undefined;
    })[];
    yAxis: ({
        scale: boolean;
        axisLine: {
            lineStyle: {
                color: string;
            };
        };
        axisLabel: {
            color: string;
            formatter: (val: number) => string;
        };
        splitLine: {
            lineStyle: {
                color: string;
            };
        };
        splitArea: {
            show: boolean;
            areaStyle: {
                color: string[];
            };
        };
        triggerEvent: boolean;
        gridIndex?: undefined;
    } | {
        scale: boolean;
        gridIndex: number;
        axisLine: {
            lineStyle: {
                color: string;
            };
        };
        axisLabel: {
            color: string;
            formatter: (val: number) => string;
        };
        splitLine: {
            lineStyle: {
                color: string;
            };
        };
        splitArea: {
            show: boolean;
            areaStyle: {
                color: string[];
            };
        };
        triggerEvent: boolean;
    })[];
    series: any[];
    backgroundColor: string;
    progressive: number;
    progressiveThreshold: number;
    progressiveChunkMode: string;
};
export {};
