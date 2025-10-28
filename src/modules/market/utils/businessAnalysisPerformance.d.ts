/**
 * 经营分析性能监控工具
 */
interface PerformanceMetrics {
    dataFetchTime: number;
    parseTime: number;
    renderTime: number;
    cacheHitRate: number;
    totalRequests: number;
    cacheHits: number;
    averageResponseTime: number;
}
declare class BusinessAnalysisPerformanceMonitor {
    private metrics;
    private requestTimes;
    private startTime;
    /**
     * 开始监控数据获取
     */
    startDataFetch(): void;
    /**
     * 结束监控数据获取
     */
    endDataFetch(): void;
    /**
     * 开始监控解析时间
     */
    startParse(): void;
    /**
     * 结束监控解析时间
     */
    endParse(): void;
    /**
     * 开始监控渲染时间
     */
    startRender(): void;
    /**
     * 结束监控渲染时间
     */
    endRender(): void;
    /**
     * 记录缓存命中
     */
    recordCacheHit(): void;
    /**
     * 记录请求
     */
    recordRequest(): void;
    /**
     * 更新缓存命中率
     */
    private updateCacheHitRate;
    /**
     * 更新平均响应时间
     */
    private updateAverageResponseTime;
    /**
     * 获取性能指标
     */
    getMetrics(): PerformanceMetrics;
    /**
     * 重置指标
     */
    reset(): void;
    /**
     * 获取性能报告
     */
    getPerformanceReport(): string;
    /**
     * 检查性能是否达标
     */
    isPerformanceGood(): boolean;
}
export declare const businessAnalysisPerformanceMonitor: BusinessAnalysisPerformanceMonitor;
export declare const getPerformanceOptimizationSuggestions: (metrics: PerformanceMetrics) => string[];
export {};
