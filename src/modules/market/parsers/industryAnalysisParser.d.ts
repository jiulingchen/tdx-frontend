/**
 * 行业分析数据解析器 - 性能优化版本
 */
/**
 * 解析所属行业数据 - 优化版本
 */
export declare function parseBelongingIndustry(content: string): string;
/**
 * 解析行业动态数据 - 优化版本
 */
export declare function parseIndustryTrends(content: string): string;
/**
 * 解析行业地位数据（从行业分析数据中提取）- 优化版本
 */
export declare function parseIndustryPositionFromAnalysis(content: string): string;
/**
 * 并行解析所有行业分析数据
 */
export declare function parseIndustryAnalysisDataParallel(content: string): Promise<{
    belongingIndustry: string;
    industryTrends: string;
    industryPosition: string;
}>;
/**
 * 清理解析缓存
 */
export declare function clearParseCache(): void;
/**
 * 获取缓存统计信息
 */
export declare function getParseCacheStats(): {
    size: number;
    maxSize: number;
    ttl: number;
};
