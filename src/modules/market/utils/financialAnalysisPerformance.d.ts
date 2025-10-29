/**
 * 财务分析性能监控工具
 */
interface FinancialPerformanceMetrics {
    parseTime: number;
    renderTime: number;
    cacheHitRate: number;
    memoryUsage: number;
    tableRenderTime: number;
}
declare class FinancialAnalysisPerformanceMonitor {
    private metrics;
    private cacheHits;
    private cacheMisses;
    private parseTimes;
    private renderTimes;
    private tableRenderTimes;
    /**
     * 记录解析时间
     */
    recordParseTime(time: number): void;
    /**
     * 记录渲染时间
     */
    recordRenderTime(time: number): void;
    /**
     * 记录表格渲染时间
     */
    recordTableRenderTime(time: number): void;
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
    getMetrics(): FinancialPerformanceMetrics;
    /**
     * 重置指标
     */
    reset(): void;
    /**
     * 获取性能报告
     */
    getReport(): string;
}
export declare const financialAnalysisPerformanceMonitor: FinancialAnalysisPerformanceMonitor;
/**
 * 财务分析性能装饰器
 */
export declare function measureFinancialAnalysisPerformance(target: any, propertyName: string, descriptor: PropertyDescriptor): PropertyDescriptor;
/**
 * 表格渲染性能监控
 */
export declare function measureTableRenderPerformance<T extends (...args: any[]) => any>(fn: T): T;
/**
 * 财务数据缓存管理
 */
declare class FinancialDataCache {
    private cache;
    private readonly TTL;
    set(key: string, data: any): void;
    get(key: string): any | null;
    clear(): void;
    size(): number;
}
export declare const financialDataCache: FinancialDataCache;
export {};
