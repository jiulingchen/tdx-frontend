export declare class PerformanceMonitor {
    private static instance;
    private metrics;
    private observers;
    static getInstance(): PerformanceMonitor;
    trackMetric(name: string, value: number, category?: string): void;
    trackApiCall(url: string, method: string, duration: number, status: number): void;
    trackInteraction(element: string, action: string, duration?: number): void;
    trackNavigation(from: string, to: string, duration: number): void;
    trackResourceLoad(url: string, type: string, duration: number, size?: number): void;
    trackMemoryUsage(): void;
    startMeasure(name: string): () => void;
    getMetricsSummary(): Record<string, {
        count: number;
        avg: number;
        min: number;
        max: number;
    }>;
    clearMetrics(): void;
    startAutoMonitoring(): void;
    stopMonitoring(): void;
}
export declare const performanceMonitor: PerformanceMonitor;
export declare const trackMetric: (name: string, value: number, category?: string) => void;
export declare const trackApiCall: (url: string, method: string, duration: number, status: number) => void;
export declare const trackInteraction: (element: string, action: string, duration?: number) => void;
export declare const trackNavigation: (from: string, to: string, duration: number) => void;
export declare const startMeasure: (name: string) => () => void;
