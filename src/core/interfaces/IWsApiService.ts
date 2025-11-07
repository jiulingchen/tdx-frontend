/**
 * WebSocket API服务接口
 * 定义统一的WebSocket API服务接口，实现解耦
 */

import type { RealTimeQuoteData } from '../types/shared'

export interface WebSocketCallbacks {
  onQuoteUpdate?: (quote: any) => void
  onError?: (error: Error) => void
  onOpen?: () => void
  onClose?: () => void
}

export interface IMarketWsApiService {
  subscribeQuote(symbol: string, market: 'SH' | 'SZ', callbacks: WebSocketCallbacks): any
  unsubscribeQuote(): void
  getQuote(symbol: string, market: 'SH' | 'SZ'): Promise<{ data: any }>
}

export interface IEtfWsApiService {
  subscribeQuote(symbol: string, market: 'SH' | 'SZ', callbacks: any): any
  unsubscribeQuote(): void
  getQuote(symbol: string, market: 'SH' | 'SZ'): Promise<{ data: RealTimeQuoteData }>
}

export interface ICbWsApiService {
  subscribeQuote(symbol: string, market: 'SH' | 'SZ', callbacks: any): any
  unsubscribeQuote(): void
  getQuote(symbol: string, market: 'SH' | 'SZ'): Promise<{ data: any }>
}

