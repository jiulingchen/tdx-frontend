import type { ResearchReportsData } from '../researchReportsParser'

// 研究报告组件Props接口
export interface ResearchReportsProps {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}

// 研究报告API响应接口
export interface ResearchReportsApiResponse {
  symbol: string
  market: string
  count: number
  items: Array<{
    name: string
    filename: string
    start: number
    length: number
    content: string
  }>
}

// 研究报告数据接口（扩展自解析器）
export interface ResearchReportsDataWithMeta extends ResearchReportsData {
  lastUpdated?: string
  source?: string
}
