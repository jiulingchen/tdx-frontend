/**
 * 实时K线WebSocket服务接口
 * 定义统一的实时K线服务接口，实现解耦
 */

import type { WebSocketStatus } from './IWebSocketService'

export interface RealtimeBarsWsCallbacks {
  onBarsUpdate?: (bars: any[], name?: string) => void
  onError?: (error: Error) => void
  onOpen?: () => void
  onClose?: () => void
}

export interface IRealtimeBarsWsService {
  setCallbacks(callbacks: RealtimeBarsWsCallbacks): void
  connect(symbol: string, market: 'SH' | 'SZ', period?: string, limit?: number): void
  disconnect(clearSymbol?: boolean): void
  getStatus(): WebSocketStatus
  isConnected(): boolean
  isFallbackToHttp(): boolean
}

// ETF和CB的RealtimeBarsWsService接口（扩展接口）
export interface IEtfRealtimeBarsWsService extends IRealtimeBarsWsService {
  connect(symbol: string, market: 'SH' | 'SZ', category?: string, limit?: number, callbacks?: any): Promise<void>
}

export interface ICbRealtimeBarsWsService extends IRealtimeBarsWsService {
  connect(symbol: string, market: 'SH' | 'SZ', period?: string, limit?: number): void
}

