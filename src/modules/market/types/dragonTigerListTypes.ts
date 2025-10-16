import type { DragonTigerListData } from '../dragonTigerListParser'

// 龙虎榜单组件Props接口
export interface DragonTigerListProps {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}

// 龙虎榜单API响应接口
export interface DragonTigerListApiResponse {
  symbol: string
  market: string
  items: Array<{
    content: string
    timestamp?: string
  }>
}
