/**
 * 公司概况性能监控工具
 */
interface PerformanceMetrics {
    parseTime: number;
    renderTime: number;
    cacheHitRate: number;
    memoryUsage: number;
}
declare class CompanyProfilePerformanceMonitor {
    private metrics;
    private cacheHits;
    private cacheMisses;
    private parseTimes;
    private renderTimes;
    /**
     * 记录解析时间
     */
    recordParseTime(time: number): void;
    /**
     * 记录渲染时间
     */
    recordRenderTime(time: number): void;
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
     * 记录内存使用情况
     */
    recordMemoryUsage(): void;
    /**
     * 计算平均值
     */
    private calculateAverage;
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
    getReport(): string;
}
export declare const companyProfilePerformanceMonitor: CompanyProfilePerformanceMonitor;
/**
 * 性能装饰器
 */
export declare function measureCompanyProfilePerformance(target: any, propertyName: string, descriptor: PropertyDescriptor): PropertyDescriptor;
/**
 * 渲染性能监控
 */
export declare function measureRenderPerformance<T extends (...args: any[]) => any>(fn: T): T;
export {};
