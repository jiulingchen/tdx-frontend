/**
 * 龙虎榜单性能监控工具
 */
interface PerformanceMetrics {
    componentLoadTime: number;
    dataFetchTime: number;
    renderTime: number;
    cacheHitRate: number;
    errorRate: number;
    memoryUsage: number;
}
interface PerformanceEvent {
    type: 'component_load' | 'data_fetch' | 'render' | 'cache_hit' | 'cache_miss' | 'error';
    timestamp: number;
    duration?: number;
    data?: any;
}
declare class DragonTigerPerformanceMonitor {
    private events;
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
     * 记录事件
     */
    recordEvent(event: PerformanceEvent): void;
    /**
     * 记录数据获取
     */
    recordDataFetch(success: boolean, duration?: number, error?: string): void;
    /**
     * 记录缓存命中
     */
    recordCacheHit(): void;
    /**
     * 记录缓存未命中
     */
    recordCacheMiss(): void;
    /**
     * 记录错误
     */
    recordError(error: string): void;
    /**
     * 更新性能指标
     */
    private updateMetrics;
    /**
     * 获取性能报告
     */
    getPerformanceReport(): PerformanceMetrics & {
        events: PerformanceEvent[];
    };
    /**
     * 重置监控数据
     */
    reset(): void;
    /**
     * 导出性能数据
     */
    exportData(): string;
    /**
     * 检查性能问题
     */
    checkPerformanceIssues(): string[];
}
export declare const dragonTigerPerformanceMonitor: DragonTigerPerformanceMonitor;
export {};
