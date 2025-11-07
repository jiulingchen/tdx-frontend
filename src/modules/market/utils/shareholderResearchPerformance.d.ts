/**
 * 股东研究性能监控工具
 */
declare global {
    interface Performance {
        memory?: {
            usedJSHeapSize: number;
            totalJSHeapSize: number;
            jsHeapSizeLimit: number;
        };
    }
}
interface PerformanceMetrics {
    parseTime: number;
    renderTime: number;
    cacheHitRate: number;
    memoryUsage: number;
    apiRequestTime: number;
    componentLoadTime: number;
}
declare class ShareholderResearchPerformanceMonitor {
    private metrics;
    private cacheHits;
    private cacheMisses;
    private parseTimes;
    private renderTimes;
    private apiRequestTimes;
    private componentLoadTimes;
    /**
     * 记录解析时间
     */
    recordParseTime(time: number): void;
    /**
     * 记录渲染时间
     */
    recordRenderTime(time: number): void;
    /**
     * 记录API请求时间
     */
    recordApiRequestTime(time: number): void;
    /**
     * 记录组件加载时间
     */
    recordComponentLoadTime(time: number): void;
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
     * 使用现代标准API或回退到非标准API
     */
    recordMemoryUsage(): Promise<void>;
    /**
     * 计算平均值
     */
    private calculateAverage;
    /**
     * 获取性能指标
     */
    getMetrics(): Promise<PerformanceMetrics>;
    /**
     * 重置指标
     */
    reset(): void;
    /**
     * 获取性能报告
     */
    getReport(): Promise<string>;
}
export declare const shareholderResearchPerformanceMonitor: ShareholderResearchPerformanceMonitor;
/**
 * 性能装饰器
 */
export declare function measureShareholderResearchPerformance(_target: any, _propertyName: string, descriptor: PropertyDescriptor): PropertyDescriptor;
/**
 * 渲染性能监控
 */
export declare function measureShareholderRenderPerformance<T extends (...args: any[]) => any>(fn: T): T;
/**
 * API请求性能监控
 */
export declare function measureShareholderApiPerformance<T extends (...args: any[]) => any>(fn: T): T;
/**
 * 组件加载性能监控
 */
export declare function measureShareholderComponentLoadTime<T extends (...args: any[]) => any>(fn: T): T;
export {};
