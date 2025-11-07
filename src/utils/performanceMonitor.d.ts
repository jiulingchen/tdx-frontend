/**
 * 性能监控工具
 * 用于监控行业分析组件的性能指标
 */
interface PerformanceMetrics {
    componentLoadTime: number;
    dataParseTime: number;
    renderTime: number;
    cacheHitRate: number;
    totalRequests: number;
    cachedRequests: number;
}
declare class PerformanceMonitor {
    private metrics;
    private timers;
    /**
     * 开始计时
     */
    startTimer(name: string): void;
    /**
     * 结束计时并记录
     */
    endTimer(name: string): number;
    /**
     * 记录缓存命中
     */
    recordCacheHit(): void;
    /**
     * 记录缓存未命中
     */
    recordCacheMiss(): void;
    /**
     * 记录API请求
     */
    recordApiRequest(): void;
    /**
     * 更新缓存命中率
     */
    private updateCacheHitRate;
    /**
     * 获取性能指标
     */
    getMetrics(): PerformanceMetrics;
    /**
     * 重置指标
     */
    reset(): void;
    /**
     * 打印性能报告
     */
    printReport(): void;
}
export declare const performanceMonitor: PerformanceMonitor;
export declare function withPerformanceMonitoring<T extends (...args: any[]) => any>(fn: T, name: string): T;
export {};
