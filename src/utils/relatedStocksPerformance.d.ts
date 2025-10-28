interface PerformanceEvent {
    type: 'dataFetch' | 'parse' | 'render' | 'cacheHit' | 'error';
    timestamp: number;
    duration?: number;
    details?: any;
}
interface PerformanceMetrics {
    totalRequests: number;
    cacheHits: number;
    averageFetchTime: number;
    averageParseTime: number;
    averageRenderTime: number;
    errorCount: number;
    lastFetchTime?: number;
}
declare class RelatedStocksPerformanceMonitor {
    private events;
    private metrics;
    private timers;
    startTimer(name: string): void;
    endTimer(name: string): number;
    recordEvent(type: PerformanceEvent['type'], details?: any, duration?: number): void;
    recordDataFetch(success: boolean, duration?: number, error?: string): void;
    recordParse(duration: number, itemCount: number): void;
    recordRender(duration: number, componentCount: number): void;
    recordCacheHit(): void;
    recordError(error: string, details?: any): void;
    private updateMetrics;
    getPerformanceReport(): PerformanceMetrics;
    checkPerformanceIssues(): string[];
    clear(): void;
}
export declare const relatedStocksPerformanceMonitor: RelatedStocksPerformanceMonitor;
export {};
