import type { CbQueryParams, CbApiResponse, ConvertibleBondData, ConvertibleBondListItem, CbPaginationParams, CbPaginationResponse, ConvertibleBondBasicInfo, ConvertibleBondQuote, ConversionTerms, CallTerms, PutTerms } from './types/cbTypes';
import type { Schemas } from '../../types/generated/api-types';
type Bar = Schemas.Bar;
/**
 * 可转债基础信息API服务
 */
export declare class CbBasicInfoApiService {
    /**
     * 获取可转债基础信息
     */
    static getBasicInfo(params: CbQueryParams, signal?: AbortSignal): Promise<CbApiResponse<ConvertibleBondBasicInfo>>;
    /**
     * 批量获取可转债基础信息
     */
    static getBatchBasicInfo(symbols: string[], signal?: AbortSignal): Promise<CbApiResponse<ConvertibleBondBasicInfo[]>>;
}
/**
 * 可转债行情API服务
 */
export declare class CbQuoteApiService {
    /**
     * 获取可转债行情数据
     */
    static getQuote(params: CbQueryParams, signal?: AbortSignal): Promise<CbApiResponse<ConvertibleBondQuote>>;
    /**
     * 批量获取可转债行情数据
     */
    static getBatchQuote(symbols: string[]): Promise<CbApiResponse<ConvertibleBondQuote[]>>;
}
/**
 * 可转债条款API服务
 */
export declare class CbTermsApiService {
    /**
     * 获取转股条款
     */
    static getConversionTerms(params: CbQueryParams, signal?: AbortSignal): Promise<CbApiResponse<ConversionTerms>>;
    /**
     * 获取赎回条款
     */
    static getCallTerms(params: CbQueryParams, signal?: AbortSignal): Promise<CbApiResponse<CallTerms>>;
    /**
     * 获取回售条款
     */
    static getPutTerms(params: CbQueryParams, signal?: AbortSignal): Promise<CbApiResponse<PutTerms>>;
}
/**
 * 可转债列表API服务
 */
export declare class CbListApiService {
    /**
     * 获取可转债列表
     */
    static getCbList(params: Partial<CbPaginationParams> & {
        market?: 'SH' | 'SZ';
    }, signal?: AbortSignal): Promise<CbApiResponse<CbPaginationResponse>>;
    /**
     * 搜索可转债
     */
    static searchCb(params: {
        keyword: string;
        limit?: number;
    }, signal?: AbortSignal): Promise<CbApiResponse<ConvertibleBondListItem[]>>;
    /**
     * 分页搜索可转债
     */
    static searchPaged(params: CbPaginationParams & {
        keyword: string;
    }, signal?: AbortSignal): Promise<CbApiResponse<CbPaginationResponse>>;
    /**
     * 获取热门可转债
     */
    static getHotCb(limit?: number): Promise<CbApiResponse<ConvertibleBondListItem[]>>;
    /**
     * 获取分页可转债列表
     */
    static listPaged(params: CbPaginationParams & {
        market?: 'SH' | 'SZ';
    }, signal?: AbortSignal): Promise<CbApiResponse<CbPaginationResponse>>;
}
/**
 * 可转债完整数据API服务
 */
export declare class CbDataApiService {
    /**
     * 获取可转债完整数据
     */
    static getCbData(params: CbQueryParams, signal?: AbortSignal): Promise<CbApiResponse<ConvertibleBondData>>;
    /**
     * 批量获取可转债完整数据
     */
    static getBatchCbData(symbols: string[], signal?: AbortSignal): Promise<CbApiResponse<ConvertibleBondData[]>>;
    /**
     * 获取可转债K线数据
     */
    static getCbBars(symbol: string, market: 'SH' | 'SZ', period?: string, limit?: number, adjust?: 'none' | 'qfq' | 'hfq', signal?: AbortSignal): Promise<CbApiResponse<Bar[]>>;
}
/**
 * 可转债市场API服务
 */
export declare class CbMarketApiService {
    /**
     * 获取可转债市场概览
     */
    static getMarketOverview(signal?: AbortSignal): Promise<{
        szCount: number;
        shCount: number;
        totalVolume: number;
        totalAmount: number;
    }>;
}
/**
 * 可转债信息API服务
 */
export declare class CbInfoApiService {
    private static cache;
    private static readonly CACHE_DURATION;
    /**
     * 获取可转债详细信息
     */
    static getCbInfo(params: CbQueryParams, signal?: AbortSignal): Promise<CbApiResponse<any>>;
    static clearCache(symbol: string, market: string): void;
    static clearAllCache(): void;
}
/**
 * 可转债数据API服务统一入口
 */
export declare class CbApiService {
    static readonly basicInfo: typeof CbBasicInfoApiService;
    static readonly quote: typeof CbQuoteApiService;
    static readonly terms: typeof CbTermsApiService;
    static readonly list: typeof CbListApiService;
    static readonly data: typeof CbDataApiService;
    static readonly market: typeof CbMarketApiService;
    static readonly info: typeof CbInfoApiService;
    /**
     * 批量获取可转债数据
     */
    static getBatchData(params: CbQueryParams[]): Promise<{
        success: any[];
        errors: any[];
    }>;
}
export default CbApiService;
