/**
 * 批量报价WebSocket API服务接口
 * 定义统一的批量报价WebSocket API服务接口，实现解耦
 */

import type { Schemas } from '@/types/generated/api-types'

type Quote = Schemas.Quote

export interface BatchQuotesWsCallbacks {
  onQuotesUpdate?: (quotes: Record<string, Quote>) => void
  onError?: (error: Error) => void
  onOpen?: () => void
  onClose?: () => void
}

export interface IBatchQuotesWsApi {
  subscribeQuotes(symbols: string[], callbacks: BatchQuotesWsCallbacks): void
  unsubscribeQuotes(): void
  getQuotes(symbols: string[]): Promise<{ data: Record<string, Quote> }>
}

export interface ICbBatchQuotesWsApi {
  subscribeQuotes(symbols: string[], callbacks: BatchQuotesWsCallbacks): void
  unsubscribeQuotes(): void
  getQuotes(symbols: string[]): Promise<{ data: Record<string, any> }>
}

export interface IEtfBatchQuotesWsApi {
  subscribeQuotes(symbols: string[], callbacks: BatchQuotesWsCallbacks): void
  unsubscribeQuotes(): void
  getQuotes(symbols: string[]): Promise<{ data: Record<string, any> }>
}

