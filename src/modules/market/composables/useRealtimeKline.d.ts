export interface UseRealtimeKlineOptions {
  symbol: string
  market: 'SH' | 'SZ'
  period?: string
  enabled?: boolean
}

export interface UseRealtimeKlineReturn {
  bars: import('vue').Ref<import('@/types/generated/api-types').Schemas.Bar[]>
  name: import('vue').Ref<string | undefined>
  loading: import('vue').Ref<boolean>
  error: import('vue').Ref<string | null>
  wsConnected: import('vue').Ref<boolean>
  subscribe: () => void
  unsubscribe: () => void
  resubscribe: (newSymbol?: string, newMarket?: 'SH' | 'SZ', newPeriod?: string) => void
  updateParams: (newSymbol?: string, newMarket?: 'SH' | 'SZ', newPeriod?: string) => void
}

export declare function useRealtimeKline(options: UseRealtimeKlineOptions): UseRealtimeKlineReturn

