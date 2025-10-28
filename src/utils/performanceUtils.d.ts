/**
 * 性能监控工具
 */
interface PerformanceMetrics {
    componentLoadTime: number;
    dataFetchTime: number;
    parseTime: number;
    renderTime: number;
    cacheHitRate: number;
    memoryUsage: number;
}
declare class PerformanceMonitor {
    private metrics;
    private timers;
    private cacheStats;
    /**
     * 开始计时
     */
    startTimer(name: string): void;
    /**
     * 结束计时
     */
    endTimer(name: string): number;
    /**
     * 记录组件加载时间
     */
    recordComponentLoad(duration: number): void;
    /**
     * 记录数据获取时间
     */
    recordDataFetch(duration: number): void;
    /**
     * 记录解析时间
     */
    recordParseTime(duration: number): void;
    /**
     * 记录渲染时间
     */
    recordRenderTime(duration: number): void;
    /**
     * 记录缓存命中
     */
    recordCacheHit(): void;
    /**
     * 记录缓存未命中
     */
    recordCacheMiss(): void;
    /**
     * 更新缓存命中率
     */
    private updateCacheHitRate;
    /**
     * 获取内存使用情况
     */
    getMemoryUsage(): number;
    /**
     * 获取性能报告
     */
    getReport(): PerformanceMetrics;
    /**
     * 重置指标
     */
    reset(): void;
}
export declare const performanceMonitor: PerformanceMonitor;
/**
 * 性能装饰器：自动测量函数执行时间
 */
export declare function measurePerformance<T extends (...args: any[]) => any>(fn: T, name: string): T;
/**
 * 性能监控工具
 */
/**
 * 性能优化建议
 */
export declare class PerformanceOptimizer {
    /**
     * 分析性能瓶颈并提供建议
     */
    static analyzePerformance(metrics: PerformanceMetrics): string[];
}
export {};
