import http from './http'
import { defaultCache } from '../utils/cache'

export interface OhlcvBar {
  time?: string
  timestamp?: string
  date?: string
  t?: string
  open: number
  high: number
  low: number
  close: number
  volume?: number
  amount?: number
}

export const marketApi = {
  async ohlcv(symbol: string, limit = 200) {
    const key = `ohlcv:${symbol}:${limit}`
    const hit = defaultCache.get(key)
    if (hit) return hit
    const res = await http.get('/api/multi-market/api/multi-market/ohlcv', { params: { symbol, limit } })
    defaultCache.set(key, res.data)
    return res.data
  },
  async health() {
    const res = await http.get('/health')
    return res.data
  },
}
