/**
 * 智能缓存管理器
 * 为经营分析Tab提供高级缓存策略
 */
interface CacheConfig {
    maxSize: number;
    ttl: number;
    maxEntries: number;
    cleanupInterval: number;
}
declare class SmartCacheManager<T = any> {
    private cache;
    private config;
    private cleanupTimer;
    constructor(config?: Partial<CacheConfig>);
    /**
     * 设置缓存项
     */
    set(key: string, data: T, priority?: number): void;
    /**
     * 获取缓存项
     */
    get(key: string): T | null;
    /**
     * 检查缓存是否存在且有效
     */
    has(key: string): boolean;
    /**
     * 删除缓存项
     */
    delete(key: string): boolean;
    /**
     * 清空所有缓存
     */
    clear(): void;
    /**
     * 获取缓存统计信息
     */
    getStats(): {
        size: number;
        totalSize: number;
        totalAccess: number;
        avgAccess: number;
        hitRate: number;
    };
    /**
     * 智能清理缓存
     */
    private cleanup;
    /**
     * 计算缓存项得分（越低越容易被删除）
     */
    private calculateScore;
    /**
     * 检查是否需要清理
     */
    private shouldCleanup;
    /**
     * 获取当前缓存大小
     */
    private getCurrentSize;
    /**
     * 计算数据大小（字节）
     */
    private calculateSize;
    /**
     * 计算命中率
     */
    private calculateHitRate;
    /**
     * 启动清理定时器
     */
    private startCleanupTimer;
    /**
     * 停止清理定时器
     */
    destroy(): void;
}
export declare const businessAnalysisCache: SmartCacheManager<any>;
export declare const tableDataCache: SmartCacheManager<any>;
export declare const cacheUtils: {
    /**
     * 生成缓存键
     */
    generateKey(prefix: string, ...params: any[]): string;
    /**
     * 批量获取缓存
     */
    batchGet<T>(cache: SmartCacheManager<T>, keys: string[]): Map<string, T>;
    /**
     * 批量设置缓存
     */
    batchSet<T>(cache: SmartCacheManager<T>, entries: Array<{
        key: string;
        value: T;
        priority?: number;
    }>): void;
    /**
     * 预热缓存
     */
    preloadCache<T>(cache: SmartCacheManager<T>, keyGenerator: () => string[], dataLoader: (key: string) => Promise<T>, priority?: number): Promise<void>;
};
export {};
