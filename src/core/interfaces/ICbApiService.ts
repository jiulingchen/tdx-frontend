import type { 
  CbQueryParams,
  CbApiResponse,
  ConvertibleBondQuote,
  ConvertibleBondListItem,
  CbPaginationParams,
  CbPaginationResponse
} from '@/modules/cb/types/cbTypes'
import type { Schemas } from '@/types/generated/api-types'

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
    ): Promise<CbApiResponse<Schemas.Bar[]>>
  }
  list: {
    listPaged(params: CbPaginationParams, signal?: AbortSignal): Promise<CbApiResponse<CbPaginationResponse>>
    searchPaged(params: CbPaginationParams & { keyword: string }, signal?: AbortSignal): Promise<CbApiResponse<CbPaginationResponse>>
  }
  market: {
    getMarketOverview(signal?: AbortSignal): Promise<any>
  }
}