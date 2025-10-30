import type { Schemas } from '@/types/generated/api-types'

export function useEtfMarket(): {
  // 状态
  klineBars: Ref<Schemas['Bar'][]>
  klineName: Ref<string | undefined>
  loading: Ref<boolean>
  error: Ref<string | null>
  queryParams: Ref<{
    symbol: string
    market: 'SH' | 'SZ'
    category: string
    limit: number
    adjust: 'none' | 'qfq' | 'hfq'
  }>
  
  // 计算属性
  hasData: ComputedRef<boolean>
  isEmpty: ComputedRef<boolean>
  
  // 方法
  fetchKlineData: (symbol: string, market: 'SH' | 'SZ', category?: string, limit?: number, adjust?: string) => Promise<void>
  clearQuery: () => void
  updateQuery: (newParams: Partial<{
    symbol: string
    market: 'SH' | 'SZ'
    category: string
    limit: number
    adjust: 'none' | 'qfq' | 'hfq'
  }>) => void
}
