import type { EtfInfo } from './types/etfTypes.ts'

// 搜索ETF
export declare const searchEtf: (keyword: string, market?: 'SH' | 'SZ') => Promise<EtfInfo[]>

// 获取ETF详情
export declare const getEtfDetail: (symbol: string, market: 'SH' | 'SZ') => Promise<EtfInfo | null>