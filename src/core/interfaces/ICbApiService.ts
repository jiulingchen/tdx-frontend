/**
 * CB API服务接口
 * 定义统一的CB API服务接口，实现解耦
 */

import type { 
  CbQueryParams,
  CbApiResponse,
  ConvertibleBondQuote,
  ConvertibleBondListItem,
  CbPaginationParams,
  CbPaginationResponse
} from '@/modules/cb/types/cbTypes'
import type { Schemas } from '@/types/generated/api-types'

type Bar = Schemas.Bar

export interface ICbApiService {
  quote: {
    getQuote(params: CbQueryParams, signal?: AbortSignal): Promise<CbApiResponse<ConvertibleBondQuote>>
  }
  data: {
    getCbBars(
      symbol: string,
      market: 'SH' | 'SZ',
      period: string,
      limit: number,
      adjust: 'none' | 'qfq' | 'hfq',
      signal?: AbortSignal
    ): Promise<{ bars: Bar[]; name?: string }>
  }
  list: {
    listPaged(params: CbPaginationParams, signal?: AbortSignal): Promise<CbPaginationResponse<ConvertibleBondListItem>>
    searchPaged(params: CbPaginationParams & { query?: string }, signal?: AbortSignal): Promise<CbPaginationResponse<ConvertibleBondListItem>>
  }
  market: {
    getMarketOverview(signal?: AbortSignal): Promise<any>
  }
}

