import { GpuMonitorApiService } from '../gpu/gpuMonitorApiService';
interface ApiResponse<T = any> {
    items?: T[];
    data?: T;
    code?: number;
    message?: string;
    success?: boolean;
}
interface MarketQueryParams {
    symbol?: string;
    market?: 'SH' | 'SZ';
    limit?: number;
}
/**
 * 业内点评API服务
 */
export declare class IndustryCommentsApiService {
    /**
     * 获取业内点评数据
     */
    static getIndustryComments(params: MarketQueryParams): Promise<ApiResponse>;
}
/**
 * 研究报告API服务
 */
export declare class ResearchReportsApiService {
    /**
     * 获取研究报告数据
     */
    static getResearchReports(params: MarketQueryParams): Promise<ApiResponse>;
}
/**
 * 公司事件API服务
 */
export declare class CompanyEventsApiService {
    /**
     * 获取公司事件数据
     */
    static getCompanyEvents(params: MarketQueryParams): Promise<ApiResponse>;
}
/**
 * 经营分析API服务
 */
export declare class BusinessAnalysisApiService {
    /**
     * 获取经营分析数据
     */
    static getBusinessAnalysis(params: MarketQueryParams): Promise<ApiResponse>;
}
/**
 * 主力追踪API服务
 */
export declare class MainFundsTrackingApiService {
    /**
     * 获取主力追踪数据
     */
    static getMainFundsTracking(params: MarketQueryParams): Promise<ApiResponse>;
}
/**
 * 机构持股明细API服务
 */
export declare class InstitutionalHoldingsApiService {
    /**
     * 获取机构持股明细数据
     */
    static getInstitutionalHoldings(params: MarketQueryParams): Promise<ApiResponse>;
}
/**
 * 分红扩股API服务
 */
export declare class DividendsSplitsApiService {
    /**
     * 获取分红扩股数据
     */
    static getDividendsSplits(params: MarketQueryParams): Promise<ApiResponse>;
}
/**
 * 高层治理API服务
 */
export declare class ExecutiveGovernanceApiService {
    /**
     * 获取高层治理数据
     */
    static getExecutiveGovernance(params: MarketQueryParams): Promise<ApiResponse>;
}
/**
 * 龙虎榜单API服务
 */
export declare class DragonTigerListApiService {
    /**
     * 获取龙虎榜单数据
     */
    static getDragonTigerList(params: MarketQueryParams): Promise<ApiResponse>;
}
/**
 * 关联个股API服务
 */
export declare class RelatedStocksApiService {
    /**
     * 获取关联个股数据
     */
    static getRelatedStocks(params: MarketQueryParams): Promise<ApiResponse>;
}
/**
 * 市场数据API服务统一入口
 */
export declare class MarketApiService {
    static readonly industryComments: typeof IndustryCommentsApiService;
    static readonly researchReports: typeof ResearchReportsApiService;
    static readonly companyEvents: typeof CompanyEventsApiService;
    static readonly businessAnalysis: typeof BusinessAnalysisApiService;
    static readonly mainFundsTracking: typeof MainFundsTrackingApiService;
    static readonly institutionalHoldings: typeof InstitutionalHoldingsApiService;
    static readonly dividendsSplits: typeof DividendsSplitsApiService;
    static readonly executiveGovernance: typeof ExecutiveGovernanceApiService;
    static readonly dragonTigerList: typeof DragonTigerListApiService;
    static readonly relatedStocks: typeof RelatedStocksApiService;
    static readonly gpu: typeof GpuMonitorApiService;
    /**
     * 批量获取市场数据
     */
    static getMarketData(params: MarketQueryParams): Promise<{
        industryComments: ApiResponse<any> | null;
        researchReports: ApiResponse<any> | null;
        companyEvents: ApiResponse<any> | null;
        errors: {
            industryComments: any;
            researchReports: any;
            companyEvents: any;
        };
    }>;
}
export default MarketApiService;
