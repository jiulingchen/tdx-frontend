/**
 * 市场数据API服务
 * 统一封装所有市场相关的API调用，使用项目的HTTP客户端
 */
import http from '@/api/http'
import type { AxiosResponse } from 'axios'
import { getApiService, API_SERVICE_KEYS } from '@/core'
import { marketApi } from './marketApi'
// 移除直接导入，使用依赖注入
// import { GpuMonitorApiService } from '../gpu/gpuMonitorApiService'

// API响应基础类型
interface ApiResponse<T = any> {
  items?: T[]
  data?: T
  code?: number
  message?: string
  success?: boolean
}

// 通用查询参数
interface MarketQueryParams {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}

/**
 * 业内点评API服务
 */
export class IndustryCommentsApiService {
  /**
   * 获取业内点评数据
   */
  static async getIndustryComments(params: MarketQueryParams): Promise<ApiResponse> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }
    
    const response: AxiosResponse<ApiResponse> = await http.get('/api/stock/industry-comments', {
      params: {
        symbol: params.symbol,
        market: params.market,
        limit: params.limit || 1
      }
    })
    return response.data
  }
}

/**
 * 研究报告API服务
 */
export class ResearchReportsApiService {
  /**
   * 获取研究报告数据
   */
  static async getResearchReports(params: MarketQueryParams): Promise<ApiResponse> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }
    
    const response: AxiosResponse<ApiResponse> = await http.get('/api/stock/research-reports', {
      params: {
        symbol: params.symbol,
        market: params.market,
        limit: params.limit || 1
      }
    })
    return response.data
  }
}

/**
 * 公司事件API服务
 */
export class CompanyEventsApiService {
  /**
   * 获取公司事件数据
   */
  static async getCompanyEvents(params: MarketQueryParams): Promise<ApiResponse> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }
    
    const response: AxiosResponse<ApiResponse> = await http.get('/api/stock/company-events', {
      params: {
        symbol: params.symbol,
        market: params.market,
        limit: params.limit || 1
      }
    })
    return response.data
  }
}

/**
 * 经营分析API服务
 */
export class BusinessAnalysisApiService {
  /**
   * 获取经营分析数据
   */
  static async getBusinessAnalysis(params: MarketQueryParams): Promise<ApiResponse> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }
    
    const response: AxiosResponse<ApiResponse> = await http.get('/api/stock/business-analysis', {
      params: {
        symbol: params.symbol,
        market: params.market,
        limit: params.limit || 1
      }
    })
    
    return response.data
  }
}

/**
 * 主力追踪API服务
 */
export class MainFundsTrackingApiService {
  /**
   * 获取主力追踪数据
   */
  static async getMainFundsTracking(params: MarketQueryParams): Promise<ApiResponse> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }
    
    const response: AxiosResponse<ApiResponse> = await http.get('/api/stock/main-funds-tracking', {
      params: {
        symbol: params.symbol,
        market: params.market,
        limit: params.limit || 1
      }
    })
    
    return response.data
  }
}

/**
 * 机构持股明细API服务
 */
export class InstitutionalHoldingsApiService {
  /**
   * 获取机构持股明细数据
   */
  static async getInstitutionalHoldings(params: MarketQueryParams): Promise<ApiResponse> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }
    
    const response: AxiosResponse<ApiResponse> = await http.get('/api/stock/institutional-holdings', {
      params: {
        symbol: params.symbol,
        market: params.market,
        limit: params.limit || 1
      }
    })
    
    return response.data
  }
}

/**
 * 分红扩股API服务
 */
export class DividendsSplitsApiService {
  /**
   * 获取分红扩股数据
   */
  static async getDividendsSplits(params: MarketQueryParams): Promise<ApiResponse> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }
    
    const response: AxiosResponse<ApiResponse> = await http.get('/api/stock/dividends-splits', {
      params: {
        symbol: params.symbol,
        market: params.market,
        limit: params.limit || 1
      }
    })
    
    return response.data
  }
}

/**
 * 高层治理API服务
 */
export class ExecutiveGovernanceApiService {
  /**
   * 获取高层治理数据
   */
  static async getExecutiveGovernance(params: MarketQueryParams): Promise<ApiResponse> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }
    
    const response: AxiosResponse<ApiResponse> = await http.get('/api/stock/executive-governance', {
      params: {
        symbol: params.symbol,
        market: params.market,
        limit: params.limit || 1
      }
    })
    
    return response.data
  }
}

/**
 * 龙虎榜单API服务
 */
export class DragonTigerListApiService {
  /**
   * 获取龙虎榜单数据
   */
  static async getDragonTigerList(params: MarketQueryParams): Promise<ApiResponse> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }
    
    const response: AxiosResponse<ApiResponse> = await http.get('/api/stock/dragon-tiger-list', {
      params: {
        symbol: params.symbol,
        market: params.market,
        limit: params.limit || 1
      }
    })
    
    return response.data
  }
}

/**
 * 关联个股API服务
 */
export class RelatedStocksApiService {
  /**
   * 获取关联个股数据
   */
  static async getRelatedStocks(params: MarketQueryParams): Promise<ApiResponse> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }
    const response: AxiosResponse<ApiResponse> = await http.get('/api/stock/related-stocks', {
      params: {
        symbol: params.symbol,
        market: params.market,
        limit: params.limit || 1
      }
    })
    return response.data
  }
}

/**
 * 市场数据API服务统一入口
 */
export class MarketApiService {
  static readonly industryComments = IndustryCommentsApiService
  static readonly researchReports = ResearchReportsApiService
  static readonly companyEvents = CompanyEventsApiService
  static readonly businessAnalysis = BusinessAnalysisApiService
  static readonly mainFundsTracking = MainFundsTrackingApiService
  static readonly institutionalHoldings = InstitutionalHoldingsApiService
  static readonly dividendsSplits = DividendsSplitsApiService
  static readonly executiveGovernance = ExecutiveGovernanceApiService
  static readonly dragonTigerList = DragonTigerListApiService
  static readonly relatedStocks = RelatedStocksApiService
  // GPU服务通过依赖注入获取，避免直接依赖
  static get gpu() {
    try {
      return getApiService(API_SERVICE_KEYS.GPU) || null
    } catch {
      // 如果服务未注册，返回null
      return null
    }
  }

  /**
   * 股票市场概览
   * 使用已有的 `marketApi.getMarketOverview` 实现，返回：
   * { szCount, shCount, totalVolume, totalAmount }
   */
  static async getMarketOverview(): Promise<{ szCount: number; shCount: number; totalVolume: number; totalAmount: number }> {
    return marketApi.getMarketOverview()
  }

  /**
   * 批量获取市场数据
   */
  static async getMarketData(params: MarketQueryParams) {
    const [industryComments, researchReports, companyEvents] = await Promise.allSettled([
      this.industryComments.getIndustryComments(params),
      this.researchReports.getResearchReports(params),
      this.companyEvents.getCompanyEvents(params)
    ])

    return {
      industryComments: industryComments.status === 'fulfilled' ? industryComments.value : null,
      researchReports: researchReports.status === 'fulfilled' ? researchReports.value : null,
      companyEvents: companyEvents.status === 'fulfilled' ? companyEvents.value : null,
      errors: {
        industryComments: industryComments.status === 'rejected' ? industryComments.reason : null,
        researchReports: researchReports.status === 'rejected' ? researchReports.reason : null,
        companyEvents: companyEvents.status === 'rejected' ? companyEvents.reason : null
      }
    }
  }
}

// 导出默认实例
export default MarketApiService
