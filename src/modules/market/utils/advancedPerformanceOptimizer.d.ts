/**
 * 高级性能优化工具
 * 用于经营分析Tab的深度性能优化
 */
interface PerformanceMetrics {
    renderTime: number;
    memoryUsage: number;
    domNodes: number;
    eventListeners: number;
    cacheHitRate: number;
    componentUpdates: number;
}
interface OptimizationSuggestion {
    type: 'critical' | 'warning' | 'info';
    title: string;
    description: string;
    impact: 'high' | 'medium' | 'low';
    action: string;
}
declare class AdvancedPerformanceOptimizer {
    private metrics;
    private updateCount;
    private observer;
    /**
     * 开始性能监控
     */
    startMonitoring(): void;
    /**
     * 停止性能监控
     */
    stopMonitoring(): void;
    /**
     * 监控内存使用
     */
    private monitorMemoryUsage;
    /**
     * 监控DOM节点数量
     */
    private monitorDOMNodes;
    /**
     * 监控事件监听器数量
     */
    private monitorEventListeners;
    /**
     * 记录组件更新
     */
    recordComponentUpdate(): void;
    /**
     * 记录缓存命中
     */
    recordCacheHit(): void;
    /**
     * 获取性能指标
     */
    getMetrics(): PerformanceMetrics;
    /**
     * 获取优化建议
     */
    getOptimizationSuggestions(): OptimizationSuggestion[];
    /**
     * 生成性能报告
     */
    generatePerformanceReport(): string;
    /**
     * 检查性能是否达标
     */
    isPerformanceOptimal(): boolean;
    /**
     * 重置指标
     */
    reset(): void;
}
export declare const advancedPerformanceOptimizer: AdvancedPerformanceOptimizer;
export declare const performanceUtils: {
    /**
     * 防抖函数
     */
    debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void;
    /**
     * 节流函数
     */
    throttle<T extends (...args: any[]) => any>(func: T, limit: number): (...args: Parameters<T>) => void;
    /**
     * 批量DOM更新
     */
    batchDOMUpdates(updates: (() => void)[]): void;
    /**
     * 延迟执行
     */
    defer(callback: () => void): void;
    /**
     * 空闲时执行
     */
    idle(callback: () => void): void;
};
export {};
