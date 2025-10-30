import type { Schemas } from '@/types/generated/api-types'

export interface UseEtfQuoteWsOptions {
  symbol: string
  market: 'SH' | 'SZ'
  name?: string
  enabled?: boolean
}

export function useEtfQuoteWs(options: UseEtfQuoteWsOptions): {
  // 状态
  quoteData: Ref<Schemas['Quote'] & { name?: string }>
  loading: Ref<boolean>
  error: Ref<string | null>
  wsConnected: Ref<boolean>
  
  // 方法
  connect: () => void
  disconnect: () => void
  retry: () => void
}
