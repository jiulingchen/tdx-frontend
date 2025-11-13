import http from '@/api/http'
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
import type { Schemas } from '@/types/generated/api-types'

type Bar = Schemas.Bar

/**
 * 可转债基础信息API服务
 */
export class CbBasicInfoApiService {
  /**
   * 获取可转债基础信息
   */
  static async getBasicInfo(params: CbQueryParams, signal?: AbortSignal): Promise<CbApiResponse<ConvertibleBondBasicInfo>> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }

    const response: AxiosResponse<CbApiResponse<ConvertibleBondBasicInfo>> = await http.get('/api/cb/basic-info', {
      params: {
        symbol: params.symbol,
        market: params.market,
        limit: params.limit || 1
      },
      timeout: 30000, // 增加到30秒超时
      signal // 传递AbortSignal
    })

    return response.data
  }

  /**
   * 批量获取可转债基础信息
   */
  static async getBatchBasicInfo(symbols: string[], signal?: AbortSignal): Promise<CbApiResponse<ConvertibleBondBasicInfo[]>> {
    const response: AxiosResponse<CbApiResponse<ConvertibleBondBasicInfo[]>> = await http.post('/api/cb/batch-basic-info', {
      symbols
    }, {
      timeout: 30000, // 增加到30秒超时
      signal // 传递AbortSignal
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
  static async getQuote(params: CbQueryParams, signal?: AbortSignal): Promise<CbApiResponse<ConvertibleBondQuote>> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }

    try {
      // 为行情查询设置合理的超时时间，避免长时间等待
      const response: AxiosResponse<any> = await http.get('/api/cb/quote', {
        params: {
          symbol: params.symbol,
          market: params.market
        },
        timeout: 30000, // 增加到30秒超时
        signal // 传递AbortSignal
      })
      
      // 检查响应结构
      if (response.data && typeof response.data === 'object') {
        // 如果响应数据直接包含symbol等字段，说明是直接返回的数据格式
        if ('symbol' in response.data && 'name' in response.data) {
          // 计算涨跌额和涨跌幅
          const last = parseFloat(response.data.last || response.data.lastPrice || 0);
          const preClose = parseFloat(response.data.pre_close || response.data.prevClose || 0);
          let change = 0;
          let changePercent = 0;
          
          if (preClose !== 0) {
            change = last - preClose;
            changePercent = ((last - preClose) / preClose) * 100;
          }
          
          // 确保数值字段是数值类型
          const data = {
            ...response.data,
            lastPrice: last,
            change: change,
            changePercent: changePercent,
            volume: parseInt(response.data.volume || 0),
            turnover: parseFloat(response.data.turnover || response.data.amount || 0),
            open: parseFloat(response.data.open || 0),
            high: parseFloat(response.data.high || 0),
            low: parseFloat(response.data.low || 0),
            prevClose: preClose
          };
          
          return {
            success: true,
            data: data
          }
        }
        // 如果响应数据包含success字段，说明是标准的API响应格式
        else if ('success' in response.data) {
          // 如果有data字段且data中有我们需要的字段
          if (response.data.data && typeof response.data.data === 'object' && 'symbol' in response.data.data) {
            // 计算涨跌额和涨跌幅
            const last = parseFloat(response.data.data.last || response.data.data.lastPrice || 0);
            const preClose = parseFloat(response.data.data.pre_close || response.data.data.prevClose || 0);
            let change = 0;
            let changePercent = 0;
            
            if (preClose !== 0) {
              change = last - preClose;
              changePercent = ((last - preClose) / preClose) * 100;
            }
            
            // 确保数值字段是数值类型
            const data = {
              ...response.data.data,
              lastPrice: last,
              change: change,
              changePercent: changePercent,
              volume: parseInt(response.data.data.volume || 0),
              turnover: parseFloat(response.data.data.turnover || response.data.data.amount || 0),
              open: parseFloat(response.data.data.open || 0),
              high: parseFloat(response.data.data.high || 0),
              low: parseFloat(response.data.data.low || 0),
              prevClose: preClose
            };
            
            return {
              success: response.data.success,
              message: response.data.message,
              data: data
            }
          }
          return response.data
        }
        // 否则，假设是直接返回的数据
        else {
          return {
            success: true,
            data: response.data
          }
        }
      }

      return {
        success: false,
        message: '无效的响应格式'
      }
    } catch (error: any) {
      // 如果是取消错误，重新抛出
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      
      // 处理不同类型的错误
      let errorMessage = '网络错误';
      
      if (error?.code === 'ECONNABORTED') {
        errorMessage = '请求超时，请稍后重试';
      } else if (error?.response?.status) {
        switch (error.response.status) {
          case 404:
            errorMessage = '未找到可转债数据';
            break;
          case 500:
            errorMessage = '服务器内部错误，请稍后重试';
            break;
          case 502:
          case 503:
          case 504:
            errorMessage = '服务暂时不可用，请稍后重试';
            break;
          default:
            errorMessage = `请求失败 (${error.response.status})`;
        }
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      // 其他错误返回失败响应
      // [CbApiService] 请求失败
      return {
        success: false,
        message: errorMessage
      }
    }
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
  static async getConversionTerms(params: CbQueryParams, signal?: AbortSignal): Promise<CbApiResponse<ConversionTerms>> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }

    const response: AxiosResponse<CbApiResponse<ConversionTerms>> = await http.get('/api/cb/conversion-terms', {
      params: {
        symbol: params.symbol,
        market: params.market
      },
      timeout: 30000, // 增加到30秒超时
      signal // 传递AbortSignal
    })

    return response.data
  }

  /**
   * 获取赎回条款
   */
  static async getCallTerms(params: CbQueryParams, signal?: AbortSignal): Promise<CbApiResponse<CallTerms>> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }

    const response: AxiosResponse<CbApiResponse<CallTerms>> = await http.get('/api/cb/call-terms', {
      params: {
        symbol: params.symbol,
        market: params.market
      },
      timeout: 30000, // 增加到30秒超时
      signal // 传递AbortSignal
    })

    return response.data
  }

  /**
   * 获取回售条款
   */
  static async getPutTerms(params: CbQueryParams, signal?: AbortSignal): Promise<CbApiResponse<PutTerms>> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }

    const response: AxiosResponse<CbApiResponse<PutTerms>> = await http.get('/api/cb/put-terms', {
      params: {
        symbol: params.symbol,
        market: params.market
      },
      timeout: 30000, // 增加到30秒超时
      signal // 传递AbortSignal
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
  static async getCbList(params: Partial<CbPaginationParams> & { market?: 'SH' | 'SZ' }, signal?: AbortSignal): Promise<CbApiResponse<CbPaginationResponse>> {
    // 构造请求参数，只添加实际提供的参数
    const requestParams: any = {};
    
    // 只有当参数存在且不为undefined时才添加
    if (params.page !== undefined) {
      requestParams.page = params.page;
    }
    if (params.size !== undefined) {
      requestParams.size = params.size;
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

    try {
      const response: AxiosResponse<CbApiResponse<CbPaginationResponse>> = await http.get('/api/cb/list', {
        params: requestParams,
        timeout: 30000, // 增加到30秒超时，给服务器更多时间处理
        signal // 传递AbortSignal
      })
      
      // 获取可转债列表响应

      return response.data
    } catch (error: any) {
      // 如果请求被取消，直接重新抛出错误
      if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
        // 可转债列表请求被取消
        throw error;
      }
      
      // 处理不同类型的错误
      let errorMessage = '网络错误';
      
      if (error?.code === 'ECONNABORTED') {
        errorMessage = '请求超时，请稍后重试';
      } else if (error?.response?.status) {
        switch (error.response.status) {
          case 404:
            errorMessage = '未找到可转债列表数据';
            break;
          case 500:
            errorMessage = '服务器内部错误，请稍后重试';
            break;
          case 502:
          case 503:
          case 504:
            errorMessage = '服务暂时不可用，请稍后重试';
            break;
          default:
            errorMessage = `请求失败 (${error.response.status})`;
        }
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      // 获取可转债列表失败
      return {
        success: false,
        message: errorMessage
      }
    }
  }

  /**
   * 搜索可转债
   */
  static async searchCb(params: { keyword: string; limit?: number }, signal?: AbortSignal): Promise<CbApiResponse<ConvertibleBondListItem[]>> {
    try {
      // 为搜索设置合理的超时时间
      const response: AxiosResponse<CbApiResponse<ConvertibleBondListItem[]>> = await http.get('/api/cb/search', {
        params: {
          keyword: params.keyword,
          limit: params.limit || 20
        },
        timeout: 30000, // 增加到30秒超时
        signal // 传递AbortSignal
      })

      return response.data
    } catch (error: any) {
      // 如果请求被取消，直接重新抛出错误
      if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
        throw error;
      }
      
      // 处理不同类型的错误
      let errorMessage = '网络错误';
      
      if (error?.code === 'ECONNABORTED') {
        errorMessage = '请求超时，请稍后重试';
      } else if (error?.response?.status) {
        switch (error.response.status) {
          case 404:
            errorMessage = '未找到匹配的可转债数据';
            break;
          case 500:
            errorMessage = '服务器内部错误，请稍后重试';
            break;
          case 502:
          case 503:
          case 504:
            errorMessage = '服务暂时不可用，请稍后重试';
            break;
          default:
            errorMessage = `请求失败 (${error.response.status})`;
        }
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      // 搜索可转债失败
      return {
        success: false,
        message: errorMessage
      }
    }
  }

  /**
   * 分页搜索可转债
   */
  static async searchPaged(params: CbPaginationParams & { keyword: string }, signal?: AbortSignal): Promise<CbApiResponse<CbPaginationResponse>> {
    // 构造请求参数
    const requestParams: any = {
      keyword: params.keyword
    };
    
    // 只有当参数存在且不为undefined时才添加
    if (params.page !== undefined) {
      requestParams.page = params.page;
    }
    if (params.size !== undefined) {
      requestParams.size = params.size;
    }
    if (params.sort !== undefined) {
      requestParams.sort = params.sort;
    }
    
    // 如果提供了筛选条件，则添加到参数中
    if (params.filter) {
      Object.assign(requestParams, params.filter);
    }

    try {
      const response: AxiosResponse<CbApiResponse<CbPaginationResponse>> = await http.get('/api/cb/search-paged', {
        params: requestParams,
        timeout: 30000, // 增加到30秒超时
        signal // 传递AbortSignal
      })

      return response.data
    } catch (error: any) {
      // 如果请求被取消，直接重新抛出错误
      if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
        throw error;
      }
      
      // 处理不同类型的错误
      let errorMessage = '网络错误';
      
      if (error?.code === 'ECONNABORTED') {
        errorMessage = '请求超时，请稍后重试';
      } else if (error?.response?.status) {
        switch (error.response.status) {
          case 404:
            errorMessage = '未找到匹配的可转债数据';
            break;
          case 500:
            errorMessage = '服务器内部错误，请稍后重试';
            break;
          case 502:
          case 503:
          case 504:
            errorMessage = '服务暂时不可用，请稍后重试';
            break;
          default:
            errorMessage = `请求失败 (${error.response.status})`;
        }
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      // 分页搜索可转债失败
      return {
        success: false,
        message: errorMessage
      }
    }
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
  static async listPaged(params: CbPaginationParams & { market?: 'SH' | 'SZ' }, signal?: AbortSignal): Promise<CbApiResponse<CbPaginationResponse>> {
    // 构造请求参数，只添加实际提供的参数
    const requestParams: any = {};
    
    // 只有当参数存在且不为undefined时才添加
    if (params.page !== undefined) {
      requestParams.page = params.page;
    }
    if (params.size !== undefined) {
      requestParams.size = params.size;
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

    try {
      const response: AxiosResponse<CbPaginationResponse> = await http.get('/api/cb/list-paged', {
        params: requestParams,
        timeout: 30000, // 增加到30秒超时
        signal // 传递AbortSignal
      })

      // 统一返回格式为CbApiResponse
      return {
        success: true,
        data: response.data
      }
    } catch (error: any) {
      // 如果请求被取消，直接重新抛出错误
      if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
        throw error;
      }
      
      // 处理不同类型的错误
      let errorMessage = '网络错误';
      
      if (error?.code === 'ECONNABORTED') {
        errorMessage = '请求超时，请稍后重试';
      } else if (error?.response?.status) {
        switch (error.response.status) {
          case 404:
            errorMessage = '未找到可转债列表数据';
            break;
          case 500:
            errorMessage = '服务器内部错误，请稍后重试';
            break;
          case 502:
          case 503:
          case 504:
            errorMessage = '服务暂时不可用，请稍后重试';
            break;
          default:
            errorMessage = `请求失败 (${error.response.status})`;
        }
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      // 获取分页可转债列表失败
      return {
        success: false,
        message: errorMessage
      }
    }
  }
}

/**
 * 可转债完整数据API服务
 */
export class CbDataApiService {
  /**
   * 获取可转债完整数据
   */
  static async getCbData(params: CbQueryParams, signal?: AbortSignal): Promise<CbApiResponse<ConvertibleBondData>> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }

    const response: AxiosResponse<CbApiResponse<ConvertibleBondData>> = await http.get('/api/cb/data', {
      params: {
        symbol: params.symbol,
        market: params.market
      },
      timeout: 30000, // 增加到30秒超时
      signal // 传递AbortSignal
    })

    return response.data
  }

  /**
   * 批量获取可转债完整数据
   */
  static async getBatchCbData(symbols: string[], signal?: AbortSignal): Promise<CbApiResponse<ConvertibleBondData[]>> {
    const response: AxiosResponse<CbApiResponse<ConvertibleBondData[]>> = await http.post('/api/cb/batch-data', {
      symbols
    }, {
      timeout: 30000, // 增加到30秒超时
      signal // 传递AbortSignal
    })

    return response.data
  }

  /**
   * 获取可转债K线数据
   */
  static async getCbBars(symbol: string, market: 'SH' | 'SZ', period: string = 'day', limit: number = 200, adjust: 'none'|'qfq'|'hfq' = 'none', signal?: AbortSignal): Promise<CbApiResponse<Bar[]>> {
    const response: AxiosResponse<Schemas.BarsResponse> = await http.get('/api/cb/realtime-bars', {
      params: {
        symbol,
        market,
        category: period,
        limit,
        adjust
      },
      timeout: 30000, // 增加到30秒超时
      signal // 传递AbortSignal
    })

    // 根据项目规范"可转债K线API响应格式转换"，需要将原始数据格式转换为标准的CbApiResponse格式
    // 原始格式: {symbol, market, category, count, bars, name}
    // 目标格式: {success: true, data: bars, message?: string}
    const bars = response.data.bars || []
    
    // 确保所有数值字段都被正确转换为数值类型
    const processedBars = bars.map((bar: any) => ({
      ...bar,
      open: bar.open !== undefined ? parseFloat(bar.open) : undefined,
      high: bar.high !== undefined ? parseFloat(bar.high) : undefined,
      low: bar.low !== undefined ? parseFloat(bar.low) : undefined,
      close: bar.close !== undefined ? parseFloat(bar.close) : undefined,
      volume: bar.volume !== undefined ? parseInt(bar.volume) : undefined
    })).filter((bar: any) => 
      bar.open !== undefined && 
      bar.high !== undefined && 
      bar.low !== undefined && 
      bar.close !== undefined &&
      !isNaN(bar.open) &&
      !isNaN(bar.high) &&
      !isNaN(bar.low) &&
      !isNaN(bar.close)
    )
    
    return {
      success: true,
      data: processedBars,
      message: 'success'
    }
  }
}

/**
 * 可转债市场API服务
 */
export class CbMarketApiService {
  /**
   * 获取可转债市场概览
   */
  static async getMarketOverview(signal?: AbortSignal): Promise<{szCount: number, shCount: number, totalVolume: number, totalAmount: number}> {
    try {
      // 获取深市可转债数量
      const szResponse = await http.get('/api/cb/list', {
        params: { market: 'SZ' },
        timeout: 30000,
        signal // 传递AbortSignal
      });

      // 获取沪市可转债数量
      const shResponse = await http.get('/api/cb/list', {
        params: { market: 'SH' },
        timeout: 30000,
        signal // 传递AbortSignal
      });

      // 从响应中提取可转债数量
      const szCount = szResponse.data?.count || 0;
      const shCount = shResponse.data?.count || 0;

      // 这里我们简单地返回可转债数量，实际的总成交量和总成交额需要其他API支持
      // 目前先返回0，后续可以根据实际需求调整
      return {
        szCount,
        shCount,
        totalVolume: 0,  // 需要其他API支持
        totalAmount: 0   // 需要其他API支持
      };
    } catch (error: any) {
      // 检查是否是取消错误，如果是则直接抛出原始错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      
      // 提供默认的市场概览数据，避免前端出现未定义错误
      return {
        szCount: 0,
        shCount: 0,
        totalVolume: 0,
        totalAmount: 0
      }
    }
  }
}

/**
 * 可转债信息API服务
 */
export class CbInfoApiService {
  // 添加缓存Map
  private static cache = new Map<string, { data: any; timestamp: number }>()
  private static readonly CACHE_DURATION = 5 * 60 * 1000 // 5分钟缓存

  /**
   * 获取可转债详细信息
   */
  static async getCbInfo(params: CbQueryParams, signal?: AbortSignal): Promise<CbApiResponse<any>> {
    if (!params.symbol || !params.market) {
      throw new Error('symbol and market are required')
    }

    // 生成缓存键
    const cacheKey = `${params.symbol}-${params.market}`
    
    // 检查缓存
    const cached = this.cache.get(cacheKey)
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data
    }

    try {
      const response: AxiosResponse<CbApiResponse<any>> = await http.get('/api/cb/info', {
        params: {
          symbol: params.symbol,
          market: params.market
        },
        timeout: 30000, // 增加到30秒超时
        signal // 传递AbortSignal
      })

      // 缓存响应
      this.cache.set(cacheKey, { data: response.data, timestamp: Date.now() })

      return response.data
    } catch (error: any) {
      // 如果是取消错误，重新抛出
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      
      // 处理不同类型的错误
      let errorMessage = '网络错误';
      
      if (error?.code === 'ECONNABORTED') {
        errorMessage = '请求超时，请稍后重试';
      } else if (error?.response?.status) {
        switch (error.response.status) {
          case 404:
            errorMessage = '未找到可转债信息';
            break;
          case 500:
            errorMessage = '服务器内部错误，请稍后重试';
            break;
          case 502:
          case 503:
          case 504:
            errorMessage = '服务暂时不可用，请稍后重试';
            break;
          default:
            errorMessage = `请求失败 (${error.response.status})`;
        }
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      // 其他错误返回失败响应
      // [CbApiService] 请求失败
      return {
        success: false,
        message: errorMessage
      }
    }
  }

  // 清除特定缓存
  static clearCache(symbol: string, market: string) {
    const cacheKey = `${symbol}-${market}`
    this.cache.delete(cacheKey)
  }

  // 清除所有缓存
  static clearAllCache() {
    this.cache.clear()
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
  static readonly market = CbMarketApiService
  static readonly info = CbInfoApiService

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
}

// 导出默认实例
export default CbApiService