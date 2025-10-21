import http from '../../api/http.js'
import type { AxiosResponse } from 'axios'
import type {
  CbQueryParams,
  CbApiResponse,
  ConvertibleBondData,
  ConvertibleBondListItem,
  CbPaginationParams,
  CbPaginationResponse,
  ConvertibleBondBasicInfo,
  ConvertibleBondQuote,
  ConversionTerms,
  CallTerms,
  PutTerms
} from './types/cbTypes'
import type { Bar } from '../market/market'

/**
 * 可转债基础信息API服务
 */
export class CbBasicInfoApiService {
  /**
   * 获取可转债基础信息
   */
  static async getBasicInfo(params: CbQueryParams): Promise<CbApiResponse<ConvertibleBondBasicInfo>> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }

    const response: AxiosResponse<CbApiResponse<ConvertibleBondBasicInfo>> = await http.get('/api/cb/basic-info', {
      params: {
        symbol: params.symbol,
        market: params.market,
        limit: params.limit || 1
      }
    })

    return response.data
  }

  /**
   * 批量获取可转债基础信息
   */
  static async getBatchBasicInfo(symbols: string[]): Promise<CbApiResponse<ConvertibleBondBasicInfo[]>> {
    const response: AxiosResponse<CbApiResponse<ConvertibleBondBasicInfo[]>> = await http.post('/api/cb/batch-basic-info', {
      symbols
    })

    return response.data
  }
}

/**
 * 可转债行情API服务
 */
export class CbQuoteApiService {
  /**
   * 获取可转债行情数据
   */
  static async getQuote(params: CbQueryParams): Promise<CbApiResponse<ConvertibleBondQuote>> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }

    // 为行情查询设置较短的超时时间，避免长时间等待
    const response: AxiosResponse<CbApiResponse<ConvertibleBondQuote>> = await http.get('/api/cb/quote', {
      params: {
        symbol: params.symbol,
        market: params.market
      },
      timeout: 10000 // 设置10秒超时，比默认的30秒更短
    })

    return response.data
  }

  /**
   * 批量获取可转债行情数据
   */
  static async getBatchQuote(symbols: string[]): Promise<CbApiResponse<ConvertibleBondQuote[]>> {
    const response: AxiosResponse<CbApiResponse<ConvertibleBondQuote[]>> = await http.post('/api/cb/batch-quote', {
      symbols
    })

    return response.data
  }
}

/**
 * 可转债条款API服务
 */
export class CbTermsApiService {
  /**
   * 获取转股条款
   */
  static async getConversionTerms(params: CbQueryParams): Promise<CbApiResponse<ConversionTerms>> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }

    const response: AxiosResponse<CbApiResponse<ConversionTerms>> = await http.get('/api/cb/conversion-terms', {
      params: {
        symbol: params.symbol,
        market: params.market
      }
    })

    return response.data
  }

  /**
   * 获取赎回条款
   */
  static async getCallTerms(params: CbQueryParams): Promise<CbApiResponse<CallTerms>> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }

    const response: AxiosResponse<CbApiResponse<CallTerms>> = await http.get('/api/cb/call-terms', {
      params: {
        symbol: params.symbol,
        market: params.market
      }
    })

    return response.data
  }

  /**
   * 获取回售条款
   */
  static async getPutTerms(params: CbQueryParams): Promise<CbApiResponse<PutTerms>> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }

    const response: AxiosResponse<CbApiResponse<PutTerms>> = await http.get('/api/cb/put-terms', {
      params: {
        symbol: params.symbol,
        market: params.market
      }
    })

    return response.data
  }
}

/**
 * 可转债列表API服务
 */
export class CbListApiService {
  /**
   * 获取可转债列表
   */
  static async getCbList(params: Partial<CbPaginationParams> & { market?: 'SH' | 'SZ' }): Promise<CbApiResponse<CbPaginationResponse>> {
    // 构造请求参数，只添加实际提供的参数
    const requestParams: any = {};
    
    // 只有当参数存在且不为undefined时才添加
    if (params.page !== undefined) {
      requestParams.page = params.page;
    }
    if (params.pageSize !== undefined) {
      requestParams.pageSize = params.pageSize;
    }
    if (params.sort !== undefined) {
      requestParams.sort = params.sort;
    }
    
    // 如果提供了筛选条件，则添加到参数中
    if (params.filter) {
      Object.assign(requestParams, params.filter);
    }
    
    // 正确处理market参数，支持ALL值
    if (params.market) {
      requestParams.market = params.market;
    }

    const response: AxiosResponse<CbApiResponse<CbPaginationResponse>> = await http.get('/api/cb/list', {
      params: requestParams
    })

    return response.data
  }

  /**
   * 搜索可转债
   */
  static async searchCb(params: { keyword: string; limit?: number }): Promise<CbApiResponse<ConvertibleBondListItem[]>> {
    // 为搜索设置较短的超时时间
    const response: AxiosResponse<CbApiResponse<ConvertibleBondListItem[]>> = await http.get('/api/cb/search', {
      params: {
        keyword: params.keyword,
        limit: params.limit || 20
      },
      timeout: 10000 // 设置10秒超时
    })

    return response.data
  }

  /**
   * 获取热门可转债
   */
  static async getHotCb(limit: number = 10): Promise<CbApiResponse<ConvertibleBondListItem[]>> {
    const response: AxiosResponse<CbApiResponse<ConvertibleBondListItem[]>> = await http.get('/api/cb/hot', {
      params: {
        limit
      }
    })

    return response.data
  }

  /**
   * 获取分页可转债列表
   */
  static async listPaged(params: CbPaginationParams & { market?: 'SH' | 'SZ' }): Promise<CbApiResponse<CbPaginationResponse>> {
    // 构造请求参数，只添加实际提供的参数
    const requestParams: any = {};
    
    // 只有当参数存在且不为undefined时才添加
    if (params.page !== undefined) {
      requestParams.page = params.page;
    }
    if (params.pageSize !== undefined) {
      requestParams.pageSize = params.pageSize;
    }
    if (params.sort !== undefined) {
      requestParams.sort = params.sort;
    }
    
    // 如果提供了筛选条件，则添加到参数中
    if (params.filter) {
      Object.assign(requestParams, params.filter);
    }
    
    // 正确处理market参数，支持ALL值
    if (params.market) {
      requestParams.market = params.market;
    }

    const response: AxiosResponse<CbApiResponse<CbPaginationResponse>> = await http.get('/api/cb/list-paged', {
      params: requestParams
    })

    return response.data
  }
}

/**
 * 可转债完整数据API服务
 */
export class CbDataApiService {
  /**
   * 获取可转债完整数据
   */
  static async getCbData(params: CbQueryParams): Promise<CbApiResponse<ConvertibleBondData>> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }

    const response: AxiosResponse<CbApiResponse<ConvertibleBondData>> = await http.get('/api/cb/data', {
      params: {
        symbol: params.symbol,
        market: params.market
      }
    })

    return response.data
  }

  /**
   * 批量获取可转债完整数据
   */
  static async getBatchCbData(symbols: string[]): Promise<CbApiResponse<ConvertibleBondData[]>> {
    const response: AxiosResponse<CbApiResponse<ConvertibleBondData[]>> = await http.post('/api/cb/batch-data', {
      symbols
    })

    return response.data
  }

  /**
   * 获取可转债K线数据
   */
  static async getCbBars(symbol: string, market: 'SH' | 'SZ', period: string = 'day', limit: number = 200, adjust: 'none'|'qfq'|'hfq' = 'none'): Promise<CbApiResponse<Bar[]>> {
    const response: AxiosResponse<any> = await http.get('/api/cb/realtime-bars', {
      params: {
        symbol,
        market,
        category: period,
        limit,
        adjust
      }
    })

    // 根据项目规范"可转债K线API响应格式转换"，需要将原始数据格式转换为标准的CbApiResponse格式
    // 原始格式: {symbol, market, category, count, bars, name}
    // 目标格式: {success: true, data: bars, message?: string}
    return {
      success: true,
      data: response.data.bars || [],
      message: 'success'
    }
  }
}

/**
 * 可转债数据API服务统一入口
 */
export class CbApiService {
  static readonly basicInfo = CbBasicInfoApiService
  static readonly quote = CbQuoteApiService
  static readonly terms = CbTermsApiService
  static readonly list = CbListApiService
  static readonly data = CbDataApiService

  /**
   * 批量获取可转债数据
   */
  static async getBatchData(params: CbQueryParams[]) {
    const promises = params.map(param => this.data.getCbData(param))
    const results = await Promise.allSettled(promises)

    return {
      success: results.filter(r => r.status === 'fulfilled').map(r => (r as PromiseFulfilledResult<any>).value),
      errors: results.filter(r => r.status === 'rejected').map(r => (r as PromiseRejectedResult).reason)
    }
  }

  /**
   * 获取可转债市场概览
   */
  static async getMarketOverview(): Promise<CbApiResponse<{
    totalCount: number
    marketDistribution: { market: string; count: number }[]
    avgConversionPremium: number
    avgBondYield: number
    topGainers: ConvertibleBondListItem[]
    topLosers: ConvertibleBondListItem[]
  }>> {
    // 暂时返回模拟数据，因为后端没有提供此接口
    return {
      success: true,
      message: 'success',
      data: {
        totalCount: 0,
        marketDistribution: [],
        avgConversionPremium: 0,
        avgBondYield: 0,
        topGainers: [],
        topLosers: []
      }
    } as any;
    
    // 一旦后端提供此接口，可以取消注释以下代码
    // const response: AxiosResponse<CbApiResponse<any>> = await http.get('/api/cb/market-overview')
    // return response.data
  }
}

// 导出默认实例
export default CbApiService