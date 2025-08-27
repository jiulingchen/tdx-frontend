import http from './http'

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
    const res = await http.get('/api/multi-market/api/multi-market/ohlcv', { params: { symbol, limit } })
    return res.data
  },
  async health() {
    const res = await http.get('/health')
    return res.data
  },
}
