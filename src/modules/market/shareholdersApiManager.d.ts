/**
 * 股东研究API请求管理器
 * 统一管理股东研究相关的API请求，避免重复请求
 */
interface RequestState {
    loading: boolean;
    error: string | null;
    lastRequestTime: number;
    cache: {
        data: any;
        timestamp: number;
    } | null;
}
/**
 * 获取股东研究数据（统一入口）
 */
export declare function fetchShareholdersData(symbol: string, market: string, limit?: number): Promise<unknown>;
/**
 * 清除指定请求的缓存
 */
export declare function clearCache(symbol: string, market: string, limit?: number): void;
/**
 * 预加载数据 - 提前获取数据以提升响应速度
 */
export declare function preloadShareholdersData(symbol: string, market: string, limit?: number): Promise<void>;
/**
 * 清除所有缓存
 */
export declare function clearAllCache(): void;
/**
 * 获取请求状态
 */
export declare function getRequestState(symbol: string, market: string, limit?: number): RequestState;
export {};
