import type { App } from 'vue';
export declare const lazyLoadElementPlus: () => Promise<{
    version: string;
    install: (app: App, options?: import("element-plus").ConfigProviderContext) => void;
}>;
export declare const lazyLoadElementPlusIcons: () => Promise<typeof import("@element-plus/icons-vue")>;
export declare const lazyLoadECharts: () => Promise<typeof import("echarts/types/dist/echarts")>;
export declare const lazyLoadEChartsCore: () => Promise<typeof import("echarts/core")>;
export declare const registerElementPlusComponents: (app: App) => void;
