import type { Schemas } from '@/types/generated/api-types'

export interface UseEtfRealtimeKlineOptions {
  symbol?: string
  market?: 'SH' | 'SZ'
  category?: string
  limit?: number
  enabled?: boolean
}

export function useEtfRealtimeKline(options?: UseEtfRealtimeKlineOptions): {
  // 状态
  bars: Ref<Schemas['Bar'][]>
  name: Ref<string | undefined>
  loading: Ref<boolean>
  error: Ref<string | null>
  wsConnected: Ref<boolean>
  
  // 参数
  symbol: Ref<string>
  market: Ref<'SH' | 'SZ'>
  category: Ref<string>
  limit: Ref<number>
  enabled: Ref<boolean>
  
  // 方法
  subscribe: () => void
  unsubscribe: () => void
  resubscribe: () => void
  updateParams: (newSymbol?: string, newMarket?: 'SH' | 'SZ', newCategory?: string, newLimit?: number) => void
  setEnabled: (enabled: boolean) => void
}
