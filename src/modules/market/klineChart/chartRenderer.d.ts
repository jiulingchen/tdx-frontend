/**
 * K线图渲染逻辑
 */
import * as echarts from 'echarts';
interface RenderParams {
    kChart: echarts.ECharts | null;
    klineRef: HTMLDivElement | null;
    props: any;
    localKCategory: any;
    isDark: boolean;
}
export declare function renderKline(params: RenderParams): {
    kChart: echarts.ECharts | null;
};
export {};
