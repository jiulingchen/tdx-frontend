/**
 * 组件懒加载管理器
 * 为经营分析Tab提供智能的组件懒加载策略
 */
import { type Component } from 'vue';
interface LazyLoadConfig {
    delay?: number;
    timeout?: number;
    loadingComponent?: Component;
    errorComponent?: Component;
    retryCount?: number;
    retryDelay?: number;
}
declare class ComponentLazyLoader {
    private config;
    private stats;
    private loadingPromises;
    constructor(config?: LazyLoadConfig);
    /**
     * 创建懒加载组件
     */
    createLazyComponent(name: string, importFn: () => Promise<any>, priority?: 'high' | 'medium' | 'low'): Component;
    /**
     * 带重试的加载函数
     */
    private loadWithRetry;
    /**
     * 根据优先级获取延迟时间
     */
    private getDelayByPriority;
    /**
     * 预加载组件
     */
    preloadComponent(name: string, importFn: () => Promise<any>): Promise<void>;
    /**
     * 批量预加载组件
     */
    preloadComponents(components: Array<{
        name: string;
        importFn: () => Promise<any>;
    }>): Promise<void>;
    /**
     * 获取加载统计
     */
    getStats(): {
        loadedCount: number;
        failedCount: number;
        totalLoadTime: number;
        avgLoadTime: number;
        loadedComponents: string[];
        failedComponents: string[];
        retryCounts: {
            [k: string]: number;
        };
    };
    /**
     * 检查组件是否已加载
     */
    isLoaded(name: string): boolean;
    /**
     * 检查组件是否加载失败
     */
    isFailed(name: string): boolean;
    /**
     * 重置统计
     */
    reset(): void;
}
export declare const componentLazyLoader: ComponentLazyLoader;
export declare const lazyLoadUtils: {
    /**
     * 创建高优先级懒加载组件
     */
    createHighPriorityComponent(name: string, importFn: () => Promise<any>): Component;
    /**
     * 创建中等优先级懒加载组件
     */
    createMediumPriorityComponent(name: string, importFn: () => Promise<any>): Component;
    /**
     * 创建低优先级懒加载组件
     */
    createLowPriorityComponent(name: string, importFn: () => Promise<any>): Component;
    /**
     * 预加载经营分析相关组件
     */
    preloadBusinessAnalysisComponents(): Promise<void>;
};
export {};
