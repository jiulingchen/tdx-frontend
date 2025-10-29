/**
 * 行业分析数据缓存工具
 */
declare class IndustryAnalysisCache {
    private cache;
    private readonly DEFAULT_EXPIRES_IN;
    /**
     * 设置缓存
     */
    set<T>(key: string, data: T, expiresIn?: number): void;
    /**
     * 获取缓存
     */
    get<T>(key: string): T | null;
    /**
     * 删除缓存
     */
    delete(key: string): void;
    /**
     * 清空所有缓存
     */
    clear(): void;
    /**
     * 生成缓存键
     */
    generateKey(symbol: string, market: string, type: string): string;
    /**
     * 获取缓存统计信息
     */
    getStats(): {
        size: number;
        keys: string[];
    };
}
export declare const industryAnalysisCache: IndustryAnalysisCache;
export declare const CACHE_KEYS: {
    readonly INDUSTRY_ANALYSIS: "industry_analysis";
    readonly INDUSTRY_POSITION: "industry_position";
    readonly BELONGING_INDUSTRY: "belonging_industry";
    readonly INDUSTRY_TRENDS: "industry_trends";
};
export {};
